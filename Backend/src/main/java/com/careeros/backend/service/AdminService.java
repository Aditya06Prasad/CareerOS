package com.careeros.backend.service;

import com.careeros.backend.dto.AdminDtos;
import com.careeros.backend.dto.JobDto;
import com.careeros.backend.exception.BadRequestException;
import com.careeros.backend.exception.ResourceNotFoundException;
import com.careeros.backend.model.AccountStatus;
import com.careeros.backend.model.Application;
import com.careeros.backend.model.ApplicationStatus;
import com.careeros.backend.model.ApprovalStatus;
import com.careeros.backend.model.Job;
import com.careeros.backend.model.JobStatus;
import com.careeros.backend.model.Notification;
import com.careeros.backend.model.RecruiterProfile;
import com.careeros.backend.model.Role;
import com.careeros.backend.model.SecurityEvent;
import com.careeros.backend.model.User;
import com.careeros.backend.model.VerificationStatus;
import com.careeros.backend.repository.ApplicationRepository;
import com.careeros.backend.repository.JobRepository;
import com.careeros.backend.repository.NotificationRepository;
import com.careeros.backend.repository.RecruiterProfileRepository;
import com.careeros.backend.repository.SecurityEventRepository;
import com.careeros.backend.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private static final DateTimeFormatter MONTH_FORMAT = DateTimeFormatter.ofPattern("MMM yyyy")
            .withZone(ZoneId.systemDefault());

    private final UserRepository userRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final SecurityEventRepository securityEventRepository;
    private final NotificationRepository notificationRepository;

    public AdminService(
            UserRepository userRepository,
            RecruiterProfileRepository recruiterProfileRepository,
            JobRepository jobRepository,
            ApplicationRepository applicationRepository,
            SecurityEventRepository securityEventRepository,
            NotificationRepository notificationRepository
    ) {
        this.userRepository = userRepository;
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.securityEventRepository = securityEventRepository;
        this.notificationRepository = notificationRepository;
    }

    public AdminDtos.DashboardDto getDashboard() {
        long students = userRepository.countByRole(Role.STUDENT);
        long recruiters = userRepository.countByRole(Role.RECRUITER);
        long admins = userRepository.countByRole(Role.ADMIN);

        long totalJobs = jobRepository.count();
        long activeApprovedJobs = jobRepository.countByStatusAndApprovalStatus(JobStatus.ACTIVE, ApprovalStatus.APPROVED);
        long pendingJobs = jobRepository.countByApprovalStatus(ApprovalStatus.PENDING);
        long pendingRecruiters = recruiterProfileRepository.countByVerificationStatus(VerificationStatus.PENDING);
        long totalApplications = applicationRepository.count();

        Map<String, Long> roleDist = new LinkedHashMap<>();
        roleDist.put("Students", students);
        roleDist.put("Recruiters", recruiters);
        roleDist.put("Admins", admins);

        Map<String, Long> appDist = buildApplicationStageCounts();

        List<AdminDtos.SecurityEventDto> recentEvents = securityEventRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .limit(5)
                .map(AdminDtos.SecurityEventDto::from)
                .toList();

        return AdminDtos.DashboardDto.builder()
                .totalStudents(students)
                .totalRecruiters(recruiters)
                .totalAdmins(admins)
                .totalJobs(totalJobs)
                .activeApprovedJobs(activeApprovedJobs)
                .pendingJobsCount(pendingJobs)
                .pendingRecruitersCount(pendingRecruiters)
                .totalApplications(totalApplications)
                .roleDistribution(roleDist)
                .applicationStatusDistribution(appDist)
                .recentSecurityEvents(recentEvents)
                .build();
    }

    public List<AdminDtos.AdminUserDto> getUsers(String query, String role, String status) {
        List<User> users = userRepository.findAllByOrderByCreatedAtDesc();
        String qLower = normalize(query);
        String roleLower = normalize(role);
        String statusLower = normalize(status);

        return users.stream()
                .filter(u -> qLower.isEmpty()
                        || containsIgnoreCase(u.getFullName(), qLower)
                        || containsIgnoreCase(u.getEmail(), qLower)
                        || containsIgnoreCase(u.getOrganization(), qLower))
                .filter(u -> roleLower.isEmpty() || (u.getRole() != null && u.getRole().name().toLowerCase(Locale.ROOT).equals(roleLower)))
                .filter(u -> statusLower.isEmpty() || (u.getStatus() != null && u.getStatus().name().toLowerCase(Locale.ROOT).equals(statusLower)))
                .map(AdminDtos.AdminUserDto::from)
                .toList();
    }

    public AdminDtos.AdminUserDto updateUserStatus(
            User adminUser,
            String targetUserId,
            AdminDtos.UpdateUserStatusRequest request,
            String clientIp
    ) {
        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User account not found."));

        if (target.getId().equals(adminUser.getId())) {
            throw new BadRequestException("You cannot deactivate your own active administrator account.");
        }

        AccountStatus nextStatus = parseAccountStatus(request.getStatus());
        target.setStatus(nextStatus);
        target.setUpdatedAt(Instant.now());
        User saved = userRepository.save(target);

        recordEvent(
                "ACCOUNT_STATUS_CHANGED",
                nextStatus == AccountStatus.ACTIVE ? "Info" : "Medium",
                adminUser.getEmail(),
                clientIp,
                "Set account status for " + saved.getEmail() + " to " + nextStatus.name() + "."
        );

        return AdminDtos.AdminUserDto.from(saved);
    }

    public List<AdminDtos.RecruiterVerificationDto> getRecruiters(String status, String query) {
        List<RecruiterProfile> profiles = recruiterProfileRepository.findAllByOrderByUpdatedAtDesc();
        Map<String, User> usersById = userRepository.findByRoleOrderByCreatedAtDesc(Role.RECRUITER)
                .stream()
                .collect(Collectors.toMap(User::getId, Function.identity(), (a, b) -> a));
        Map<String, Long> jobCountByRecruiter = jobRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .collect(Collectors.groupingBy(Job::getRecruiterId, Collectors.counting()));

        String statusLower = normalize(status);
        String qLower = normalize(query);

        return profiles.stream()
                .filter(p -> statusLower.isEmpty() || (p.getVerificationStatus() != null
                        && p.getVerificationStatus().name().toLowerCase(Locale.ROOT).equals(statusLower)))
                .filter(p -> qLower.isEmpty()
                        || containsIgnoreCase(p.getCompanyName(), qLower)
                        || containsIgnoreCase(p.getContactName(), qLower)
                        || containsIgnoreCase(p.getContactEmail(), qLower)
                        || containsIgnoreCase(p.getIndustry(), qLower))
                .map(p -> {
                    User owner = usersById.get(p.getUserId());
                    String accountStatus = owner != null && owner.getStatus() != null
                            ? owner.getStatus().name()
                            : "ACTIVE";
                    long jobsCount = jobCountByRecruiter.getOrDefault(p.getUserId(), 0L);
                    return AdminDtos.RecruiterVerificationDto.from(p, accountStatus, jobsCount);
                })
                .toList();
    }

    public AdminDtos.RecruiterVerificationDto updateRecruiterVerification(
            User adminUser,
            String recruiterProfileId,
            AdminDtos.UpdateRecruiterVerificationRequest request,
            String clientIp
    ) {
        RecruiterProfile profile = recruiterProfileRepository.findById(recruiterProfileId)
                .orElseThrow(() -> new ResourceNotFoundException("Recruiter profile not found."));

        VerificationStatus nextStatus = parseVerificationStatus(request.getStatus());
        Instant now = Instant.now();

        profile.setVerificationStatus(nextStatus);
        profile.setVerificationRemarks(trimOrNull(request.getRemarks()));
        profile.setVerifiedAt(nextStatus == VerificationStatus.APPROVED ? now : null);
        profile.setUpdatedAt(now);
        RecruiterProfile saved = recruiterProfileRepository.save(profile);

        notificationRepository.save(Notification.builder()
                .userId(saved.getUserId())
                .role(Role.RECRUITER)
                .category("Account Verification")
                .title("Company Verification " + nextStatus.name())
                .message(nextStatus == VerificationStatus.APPROVED
                        ? "Your company profile has been verified by the Placement Office."
                        : "Your verification status was updated to " + nextStatus.name() + ".")
                .actionPath("/recruiter/profile")
                .read(false)
                .createdAt(now)
                .build());

        recordEvent(
                "RECRUITER_VERIFICATION_" + nextStatus.name(),
                "Info",
                adminUser.getEmail(),
                clientIp,
                "Updated verification for " + saved.getCompanyName() + " to " + nextStatus.name() + "."
        );

        User owner = userRepository.findById(saved.getUserId()).orElse(null);
        String accountStatus = owner != null && owner.getStatus() != null ? owner.getStatus().name() : "ACTIVE";
        long jobsCount = jobRepository.findByRecruiterIdOrderByCreatedAtDesc(saved.getUserId()).size();
        return AdminDtos.RecruiterVerificationDto.from(saved, accountStatus, jobsCount);
    }

    public List<JobDto> getAllJobs(String approvalStatus, String query) {
        List<Job> jobs = jobRepository.findAllByOrderByCreatedAtDesc();
        String approvalLower = normalize(approvalStatus);
        String qLower = normalize(query);

        return jobs.stream()
                .filter(j -> approvalLower.isEmpty() || (j.getApprovalStatus() != null
                        && j.getApprovalStatus().name().toLowerCase(Locale.ROOT).equals(approvalLower)))
                .filter(j -> qLower.isEmpty()
                        || containsIgnoreCase(j.getTitle(), qLower)
                        || containsIgnoreCase(j.getCompanyName(), qLower)
                        || containsIgnoreCase(j.getLocation(), qLower))
                .map(j -> JobDto.from(j, false))
                .toList();
    }

    public JobDto updateJobApproval(
            User adminUser,
            String jobId,
            AdminDtos.UpdateJobApprovalRequest request,
            String clientIp
    ) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job posting not found."));

        ApprovalStatus nextApproval = parseApprovalStatus(request.getApprovalStatus());
        Instant now = Instant.now();
        job.setApprovalStatus(nextApproval);
        job.setModerationReason(trimOrNull(request.getModerationReason()));
        job.setUpdatedAt(now);
        Job saved = jobRepository.save(job);

        notificationRepository.save(Notification.builder()
                .userId(saved.getRecruiterId())
                .role(Role.RECRUITER)
                .category("Job Moderation")
                .title(saved.getTitle() + " • " + nextApproval.name())
                .message("Administrator set job approval status to " + nextApproval.name() + ".")
                .actionPath("/recruiter/jobs")
                .read(false)
                .createdAt(now)
                .build());

        recordEvent(
                "JOB_MODERATION_" + nextApproval.name(),
                "Info",
                adminUser.getEmail(),
                clientIp,
                "Updated approval status for '" + saved.getTitle() + "' (" + saved.getCompanyName() + ") to " + nextApproval.name() + "."
        );

        return JobDto.from(saved, false);
    }

    public void removeJob(User adminUser, String jobId, String clientIp) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job posting not found."));

        applicationRepository.deleteByJobId(job.getId());
        jobRepository.delete(job);

        notificationRepository.save(Notification.builder()
                .userId(job.getRecruiterId())
                .role(Role.RECRUITER)
                .category("Job Moderation")
                .title("Listing Removed: " + job.getTitle())
                .message("This job posting was removed by the Placement Office administrator.")
                .actionPath("/recruiter/jobs")
                .read(false)
                .createdAt(Instant.now())
                .build());

        recordEvent(
                "JOB_REMOVED",
                "Medium",
                adminUser.getEmail(),
                clientIp,
                "Removed job posting '" + job.getTitle() + "' by " + job.getCompanyName() + "."
        );
    }

    public AdminDtos.AnalyticsDto getAnalytics() {
        List<User> users = userRepository.findAllByOrderByCreatedAtDesc();
        List<Job> jobs = jobRepository.findAllByOrderByCreatedAtDesc();
        List<Application> applications = applicationRepository.findAll();

        long activeUsers = users.stream().filter(u -> u.getStatus() == AccountStatus.ACTIVE).count();
        long inactiveUsers = users.size() - activeUsers;
        long students = users.stream().filter(u -> u.getRole() == Role.STUDENT).count();
        long recruiters = users.stream().filter(u -> u.getRole() == Role.RECRUITER).count();
        long admins = users.stream().filter(u -> u.getRole() == Role.ADMIN).count();

        long approvedJobs = jobs.stream().filter(j -> j.getApprovalStatus() == ApprovalStatus.APPROVED).count();
        long pendingJobs = jobs.stream().filter(j -> j.getApprovalStatus() == ApprovalStatus.PENDING).count();
        long rejectedJobs = jobs.stream().filter(j -> j.getApprovalStatus() == ApprovalStatus.REJECTED).count();

        Map<String, Long> roleDist = new LinkedHashMap<>();
        roleDist.put("Students", students);
        roleDist.put("Recruiters", recruiters);
        roleDist.put("Admins", admins);

        Map<String, Long> jobApprovalDist = new LinkedHashMap<>();
        jobApprovalDist.put("Approved", approvedJobs);
        jobApprovalDist.put("Pending", pendingJobs);
        jobApprovalDist.put("Rejected", rejectedJobs);

        Map<String, Long> appStageDist = buildApplicationStageCounts();
        List<AdminDtos.MonthlyTrendPoint> monthly = buildMonthlyActivity(users, jobs, applications);

        return AdminDtos.AnalyticsDto.builder()
                .totalUsers(users.size())
                .activeUsers(activeUsers)
                .inactiveUsers(inactiveUsers)
                .totalStudents(students)
                .totalRecruiters(recruiters)
                .totalAdmins(admins)
                .totalJobs(jobs.size())
                .approvedJobs(approvedJobs)
                .pendingJobs(pendingJobs)
                .rejectedJobs(rejectedJobs)
                .totalApplications(applications.size())
                .roleDistribution(roleDist)
                .jobApprovalDistribution(jobApprovalDist)
                .applicationStageDistribution(appStageDist)
                .monthlyActivity(monthly)
                .build();
    }

    public List<AdminDtos.SecurityEventDto> getSecurityEvents(String severity) {
        String sevLower = normalize(severity);
        return securityEventRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .filter(ev -> sevLower.isEmpty() || (ev.getSeverity() != null
                        && ev.getSeverity().toLowerCase(Locale.ROOT).equals(sevLower)))
                .map(AdminDtos.SecurityEventDto::from)
                .toList();
    }

    public AdminDtos.SecurityEventDto acknowledgeSecurityEvent(String eventId) {
        SecurityEvent event = securityEventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Security event not found."));
        event.setStatus("Reviewed");
        return AdminDtos.SecurityEventDto.from(securityEventRepository.save(event));
    }

    private Map<String, Long> buildApplicationStageCounts() {
        Map<String, Long> counts = new LinkedHashMap<>();
        for (ApplicationStatus st : ApplicationStatus.values()) {
            counts.put(st.getDisplayLabel(), applicationRepository.countByStatus(st));
        }
        return counts;
    }

    private List<AdminDtos.MonthlyTrendPoint> buildMonthlyActivity(
            List<User> users,
            List<Job> jobs,
            List<Application> applications
    ) {
        Map<String, long[]> buckets = new LinkedHashMap<>();
        for (User u : users) {
            String key = u.getCreatedAt() != null ? MONTH_FORMAT.format(u.getCreatedAt()) : "Current";
            buckets.computeIfAbsent(key, k -> new long[3])[0]++;
        }
        for (Job j : jobs) {
            String key = j.getCreatedAt() != null ? MONTH_FORMAT.format(j.getCreatedAt()) : "Current";
            buckets.computeIfAbsent(key, k -> new long[3])[1]++;
        }
        for (Application a : applications) {
            String key = a.getAppliedAt() != null ? MONTH_FORMAT.format(a.getAppliedAt()) : "Current";
            buckets.computeIfAbsent(key, k -> new long[3])[2]++;
        }

        List<AdminDtos.MonthlyTrendPoint> result = new ArrayList<>();
        for (Map.Entry<String, long[]> entry : buckets.entrySet()) {
            result.add(AdminDtos.MonthlyTrendPoint.builder()
                    .month(entry.getKey())
                    .users(entry.getValue()[0])
                    .jobs(entry.getValue()[1])
                    .applications(entry.getValue()[2])
                    .build());
        }
        return result;
    }

    private void recordEvent(String eventType, String severity, String actorEmail, String ipAddress, String description) {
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

    private AccountStatus parseAccountStatus(String raw) {
        try {
            return AccountStatus.valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (Exception ex) {
            throw new BadRequestException("Unsupported account status: " + raw);
        }
    }

    private VerificationStatus parseVerificationStatus(String raw) {
        try {
            return VerificationStatus.valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (Exception ex) {
            throw new BadRequestException("Unsupported verification status: " + raw);
        }
    }

    private ApprovalStatus parseApprovalStatus(String raw) {
        try {
            return ApprovalStatus.valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (Exception ex) {
            throw new BadRequestException("Unsupported approval status: " + raw);
        }
    }

    private String normalize(String value) {
        if (value == null || value.isBlank() || "all".equalsIgnoreCase(value.trim())) {
            return "";
        }
        return value.trim().toLowerCase(Locale.ROOT);
    }

    private boolean containsIgnoreCase(String source, String targetLower) {
        return source != null && source.toLowerCase(Locale.ROOT).contains(targetLower);
    }

    private String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
