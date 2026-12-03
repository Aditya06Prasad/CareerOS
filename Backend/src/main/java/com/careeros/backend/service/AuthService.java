package com.careeros.backend.service;

import com.careeros.backend.dto.AuthResponse;
import com.careeros.backend.dto.LoginRequest;
import com.careeros.backend.dto.RegisterRequest;
import com.careeros.backend.dto.UserDto;
import com.careeros.backend.exception.BadRequestException;
import com.careeros.backend.exception.DuplicateResourceException;
import com.careeros.backend.exception.UnauthorizedException;
import com.careeros.backend.model.AccountStatus;
import com.careeros.backend.model.Notification;
import com.careeros.backend.model.RecruiterProfile;
import com.careeros.backend.model.Role;
import com.careeros.backend.model.SecurityEvent;
import com.careeros.backend.model.StudentProfile;
import com.careeros.backend.model.User;
import com.careeros.backend.model.VerificationStatus;
import com.careeros.backend.repository.NotificationRepository;
import com.careeros.backend.repository.RecruiterProfileRepository;
import com.careeros.backend.repository.SecurityEventRepository;
import com.careeros.backend.repository.StudentProfileRepository;
import com.careeros.backend.repository.UserRepository;
import com.careeros.backend.util.InitialsUtil;
import com.careeros.backend.util.ProfileCompletionUtil;
import com.careeros.backend.util.TokenService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Locale;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final NotificationRepository notificationRepository;
    private final SecurityEventRepository securityEventRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;

    public AuthService(
            UserRepository userRepository,
            StudentProfileRepository studentProfileRepository,
            RecruiterProfileRepository recruiterProfileRepository,
            NotificationRepository notificationRepository,
            SecurityEventRepository securityEventRepository,
            PasswordEncoder passwordEncoder,
            TokenService tokenService
    ) {
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.notificationRepository = notificationRepository;
        this.securityEventRepository = securityEventRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenService = tokenService;
    }

    public AuthResponse register(RegisterRequest request, String clientIp) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new DuplicateResourceException("An account with this email already exists.");
        }

        Role role = parseRegisterRole(request.getRole());
        String fullName = request.getFullName().trim();
        Instant now = Instant.now();

        String subtitle;
        String organization;
        if (role == Role.RECRUITER) {
            String company = (request.getCompanyName() != null && !request.getCompanyName().isBlank())
                    ? request.getCompanyName().trim()
                    : "Partner Company";
            subtitle = "Recruiter • " + company;
            organization = company;
        } else {
            String degree = (request.getDegree() != null && !request.getDegree().isBlank())
                    ? request.getDegree().trim() : "B.Tech";
            String branch = (request.getBranch() != null && !request.getBranch().isBlank())
                    ? request.getBranch().trim() : "CSE";
            String college = (request.getCollege() != null && !request.getCollege().isBlank())
                    ? request.getCollege().trim() : "CareerOS Partner Institute";
            subtitle = degree + " • " + branch;
            organization = college;
        }

        User user = User.builder()
                .fullName(fullName)
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(role)
                .status(AccountStatus.ACTIVE)
                .avatarInitials(InitialsUtil.fromName(fullName))
                .subtitle(subtitle)
                .organization(organization)
                .createdAt(now)
                .updatedAt(now)
                .lastLoginAt(now)
                .build();

        User saved = userRepository.save(user);

        if (role == Role.STUDENT) {
            StudentProfile profile = StudentProfile.builder()
                    .userId(saved.getId())
                    .fullName(fullName)
                    .email(normalizedEmail)
                    .college(organization)
                    .degree((request.getDegree() != null && !request.getDegree().isBlank()) ? request.getDegree().trim() : "B.Tech")
                    .branch((request.getBranch() != null && !request.getBranch().isBlank()) ? request.getBranch().trim() : "Computer Science & Engineering")
                    .graduationYear(request.getGraduationYear() != null ? request.getGraduationYear().trim() : "")
                    .createdAt(now)
                    .updatedAt(now)
                    .build();
            profile.setProfileCompletion(ProfileCompletionUtil.calculate(profile, false));
            studentProfileRepository.save(profile);
        } else if (role == Role.RECRUITER) {
            String industry = (request.getIndustry() != null && !request.getIndustry().isBlank())
                    ? request.getIndustry().trim()
                    : "Technology";
            recruiterProfileRepository.save(RecruiterProfile.builder()
                    .userId(saved.getId())
                    .companyName(organization)
                    .industry(industry)
                    .contactName(fullName)
                    .contactEmail(normalizedEmail)
                    .verificationStatus(VerificationStatus.PENDING)
                    .createdAt(now)
                    .updatedAt(now)
                    .build());
        }

        notificationRepository.save(Notification.builder()
                .userId(saved.getId())
                .role(saved.getRole())
                .category("Welcome")
                .title("Welcome to CareerOS")
                .message(role == Role.RECRUITER
                        ? "Complete your company profile and publish your first job opening."
                        : "Complete your student profile and upload your PDF resume to get started.")
                .actionPath(role == Role.RECRUITER ? "/recruiter/profile" : "/student/profile")
                .read(false)
                .createdAt(now)
                .build());

        recordSecurityEvent("USER_REGISTERED", "Info", normalizedEmail, clientIp,
                "New " + role.name().toLowerCase(Locale.ROOT) + " account registered.");

        String token = tokenService.generateToken(saved);
        return AuthResponse.builder()
                .token(token)
                .user(UserDto.from(saved))
                .message("Account registered successfully.")
                .build();
    }

    public AuthResponse login(LoginRequest request, String clientIp) {
        String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> {
                    recordSecurityEvent("LOGIN_FAILED", "Medium", normalizedEmail, clientIp,
                            "Login attempt for unrecognized email.");
                    return new UnauthorizedException("Invalid email or password.");
                });

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            recordSecurityEvent("LOGIN_FAILED", "Medium", normalizedEmail, clientIp,
                    "Invalid password supplied during login.");
            throw new UnauthorizedException("Invalid email or password.");
        }

        if (user.getStatus() != AccountStatus.ACTIVE) {
            recordSecurityEvent("BLOCKED_LOGIN", "High", normalizedEmail, clientIp,
                    "Login blocked because account status is " + user.getStatus() + ".");
            throw new UnauthorizedException("Your account is currently " + user.getStatus().name().toLowerCase(Locale.ROOT)
                    + ". Contact the Placement Office administrator.");
        }

        if (request.getRole() != null && !request.getRole().isBlank()) {
            Role requestedRole = parseAnyRole(request.getRole());
            if (user.getRole() != requestedRole) {
                throw new BadRequestException("This account is registered as " + user.getRole().name().toLowerCase(Locale.ROOT)
                        + ", not " + requestedRole.name().toLowerCase(Locale.ROOT) + ".");
            }
        }

        user.setLastLoginAt(Instant.now());
        user.setUpdatedAt(Instant.now());
        User updated = userRepository.save(user);

        recordSecurityEvent("LOGIN_SUCCESS", "Info", normalizedEmail, clientIp,
                "Authenticated session started for role " + updated.getRole().name() + ".");

        String token = tokenService.generateToken(updated);
        return AuthResponse.builder()
                .token(token)
                .user(UserDto.from(updated))
                .message("Signed in successfully.")
                .build();
    }

    public UserDto getCurrentUser(User authenticatedUser) {
        if (authenticatedUser == null) {
            throw new UnauthorizedException("Not authenticated.");
        }
        return UserDto.from(authenticatedUser);
    }

    private Role parseRegisterRole(String rawRole) {
        Role role = parseAnyRole(rawRole);
        if (role == Role.ADMIN) {
            throw new BadRequestException("Administrator accounts cannot be self-registered.");
        }
        return role;
    }

    private Role parseAnyRole(String rawRole) {
        if (rawRole == null || rawRole.isBlank()) {
            throw new BadRequestException("Role is required.");
        }
        try {
            return Role.valueOf(rawRole.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Unsupported role: " + rawRole);
        }
    }

    private void recordSecurityEvent(String eventType, String severity, String actorEmail, String ipAddress, String description) {
        securityEventRepository.save(SecurityEvent.builder()
                .eventType(eventType)
                .severity(severity)
                .actorEmail(actorEmail)
                .ipAddress(ipAddress != null ? ipAddress : "127.0.0.1")
                .description(description)
                .status("Audit Logged")
                .createdAt(Instant.now())
                .build());
    }
}
