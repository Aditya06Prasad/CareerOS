package com.careeros.backend.config;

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
import com.careeros.backend.model.StudentProfile;
import com.careeros.backend.model.User;
import com.careeros.backend.model.VerificationStatus;
import com.careeros.backend.repository.ApplicationRepository;
import com.careeros.backend.repository.JobRepository;
import com.careeros.backend.repository.NotificationRepository;
import com.careeros.backend.repository.RecruiterProfileRepository;
import com.careeros.backend.repository.SecurityEventRepository;
import com.careeros.backend.repository.StudentProfileRepository;
import com.careeros.backend.repository.UserRepository;
import com.careeros.backend.util.InitialsUtil;
import com.careeros.backend.util.ProfileCompletionUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * Seeds starter accounts and baseline placement records into MongoDB idempotently
 * when collections are empty, enabling immediate end-to-end demonstration.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final RecruiterProfileRepository recruiterProfileRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final NotificationRepository notificationRepository;
    private final SecurityEventRepository securityEventRepository;
    private final PasswordEncoder passwordEncoder;
    private final boolean seedEnabled;

    public DataSeeder(
            UserRepository userRepository,
            StudentProfileRepository studentProfileRepository,
            RecruiterProfileRepository recruiterProfileRepository,
            JobRepository jobRepository,
            ApplicationRepository applicationRepository,
            NotificationRepository notificationRepository,
            SecurityEventRepository securityEventRepository,
            PasswordEncoder passwordEncoder,
            @Value("${careeros.seed.enabled:true}") boolean seedEnabled
    ) {
        this.userRepository = userRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.notificationRepository = notificationRepository;
        this.securityEventRepository = securityEventRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedEnabled = seedEnabled;
    }

    @Override
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }

        try {
            Instant now = Instant.now();

            User student = ensureUser(
                    "aditya.prasad@careeros.demo",
                    "Aditya Prasad",
                    "Student@123",
                    Role.STUDENT,
                    "B.Tech • Computer Science & Engineering",
                    "National Institute of Technology, Raipur",
                    now
            );

            User student2 = ensureUser(
                    "riya.deshmukh@careeros.demo",
                    "Riya Deshmukh",
                    "Student@123",
                    Role.STUDENT,
                    "B.Tech • Information Technology",
                    "COEP Technological University, Pune",
                    now
            );

            User recruiter = ensureUser(
                    "ananya.verma@razorpay.demo",
                    "Ananya Verma",
                    "Recruiter@123",
                    Role.RECRUITER,
                    "Lead Technical Recruiter • Razorpay",
                    "Razorpay Software Pvt. Ltd.",
                    now
            );

            User pendingRecruiter = ensureUser(
                    "nikhil.sharma@finstack.demo",
                    "Nikhil Sharma",
                    "Recruiter@123",
                    Role.RECRUITER,
                    "Talent Acquisition Lead • FinStack",
                    "FinStack Technologies Pvt. Ltd.",
                    now
            );

            User admin = ensureUser(
                    "vikram.nair@careeros.demo",
                    "Dr. Vikram Nair",
                    "Admin@123",
                    Role.ADMIN,
                    "Placement Cell Director • Admin",
                    "Training & Placement Office",
                    now
            );

            seedNotificationsIfEmpty(student, recruiter, admin, now);
            seedSecurityEventIfEmpty(now);
            seedStudentProfilesIfEmpty(student, student2, now);
            seedRecruiterProfilesIfEmpty(recruiter, pendingRecruiter, now);
            List<Job> seededJobs = seedJobsIfEmpty(recruiter, pendingRecruiter, now);
            seedApplicationsIfEmpty(student, student2, seededJobs, now);

            log.info("CareerOS DataSeeder verified starter MongoDB data.");
        } catch (Exception ex) {
            log.warn("CareerOS DataSeeder skipped (database unavailable or partial seed): {}", ex.getMessage());
        }
    }

    private User ensureUser(
            String email,
            String fullName,
            String rawPassword,
            Role role,
            String subtitle,
            String organization,
            Instant now
    ) {
        return userRepository.findByEmailIgnoreCase(email).orElseGet(() ->
                userRepository.save(User.builder()
                        .fullName(fullName)
                        .email(email)
                        .passwordHash(passwordEncoder.encode(rawPassword))
                        .role(role)
                        .status(AccountStatus.ACTIVE)
                        .avatarInitials(InitialsUtil.fromName(fullName))
                        .subtitle(subtitle)
                        .organization(organization)
                        .createdAt(now)
                        .updatedAt(now)
                        .build())
        );
    }

    private void seedNotificationsIfEmpty(User student, User recruiter, User admin, Instant now) {
        if (notificationRepository.count() > 0) {
            return;
        }
        notificationRepository.saveAll(List.of(
                Notification.builder()
                        .userId(student.getId())
                        .role(Role.STUDENT)
                        .category("Onboarding")
                        .title("Student Profile Ready")
                        .message("Keep your skills and PDF resume up to date before campus drives.")
                        .actionPath("/student/profile")
                        .read(false)
                        .createdAt(now)
                        .build(),
                Notification.builder()
                        .userId(recruiter.getId())
                        .role(Role.RECRUITER)
                        .category("Recruiter Portal")
                        .title("Recruiter Workspace Active")
                        .message("Publish job openings and review incoming student applications.")
                        .actionPath("/recruiter/jobs")
                        .read(false)
                        .createdAt(now)
                        .build(),
                Notification.builder()
                        .userId(admin.getId())
                        .role(Role.ADMIN)
                        .category("Governance")
                        .title("Placement Cell Admin Console Ready")
                        .message("Review recruiter verifications, moderate jobs, and monitor system events.")
                        .actionPath("/admin/dashboard")
                        .read(false)
                        .createdAt(now)
                        .build()
        ));
    }

    private void seedSecurityEventIfEmpty(Instant now) {
        if (securityEventRepository.count() > 0) {
            return;
        }
        securityEventRepository.save(SecurityEvent.builder()
                .eventType("SYSTEM_INITIALIZED")
                .severity("Info")
                .actorEmail("system@careeros.local")
                .ipAddress("127.0.0.1")
                .description("CareerOS core database seeded with starter Student, Recruiter, and Admin accounts.")
                .status("Audit Logged")
                .createdAt(now)
                .build());
    }

    private void seedStudentProfilesIfEmpty(User student, User student2, Instant now) {
        if (studentProfileRepository.count() > 0) {
            return;
        }

        StudentProfile p1 = StudentProfile.builder()
                .userId(student.getId())
                .fullName(student.getFullName())
                .email(student.getEmail())
                .phone("+91 98765 43210")
                .location("Raipur, Chhattisgarh")
                .bio("Final-year B.Tech CSE undergraduate focused on full-stack web engineering with React, Spring Boot, and MongoDB.")
                .targetRole("Full Stack Developer")
                .githubUrl("https://github.com/aditya-prasad")
                .linkedinUrl("https://linkedin.com/in/aditya-prasad")
                .college("National Institute of Technology, Raipur")
                .degree("B.Tech")
                .branch("Computer Science & Engineering")
                .graduationYear("2026")
                .cgpa("8.64")
                .technicalSkills(List.of(
                        StudentProfile.SkillEntry.builder().name("React").level(80).category("Frontend").build(),
                        StudentProfile.SkillEntry.builder().name("JavaScript").level(82).category("Frontend").build(),
                        StudentProfile.SkillEntry.builder().name("Java").level(75).category("Backend").build(),
                        StudentProfile.SkillEntry.builder().name("Spring Boot").level(70).category("Backend").build(),
                        StudentProfile.SkillEntry.builder().name("MongoDB").level(72).category("Database").build(),
                        StudentProfile.SkillEntry.builder().name("Tailwind CSS").level(84).category("Frontend").build()
                ))
                .softSkills(List.of("Technical Communication", "Agile Collaboration", "Problem Solving"))
                .projects(List.of(
                        StudentProfile.ProjectEntry.builder()
                                .id("proj-1")
                                .title("CareerOS Placement Portal")
                                .stack(List.of("React", "Tailwind CSS", "Spring Boot", "MongoDB"))
                                .summary("Unified career and campus placement management platform connecting students, recruiters, and admins.")
                                .link("https://github.com/aditya-prasad/careeros")
                                .year("2026")
                                .build(),
                        StudentProfile.ProjectEntry.builder()
                                .id("proj-2")
                                .title("Distributed Task Queue Engine")
                                .stack(List.of("Java", "Spring Boot", "MongoDB"))
                                .summary("Fault-tolerant job processing service with retry scheduling and status audit logs.")
                                .year("2025")
                                .build()
                ))
                .certifications(List.of(
                        StudentProfile.CertificationEntry.builder()
                                .id("cert-1")
                                .name("Oracle Certified Foundations Associate — Java")
                                .issuer("Oracle University")
                                .date("May 2025")
                                .credentialId("OCFA-J21-5832")
                                .build()
                ))
                .experiences(List.of(
                        StudentProfile.ExperienceEntry.builder()
                                .id("exp-1")
                                .role("Software Engineering Intern")
                                .company("TechSpark Labs")
                                .duration("May 2025 – Jul 2025")
                                .location("Remote")
                                .description("Built REST endpoints in Spring Boot and responsive React dashboard modules.")
                                .build()
                ))
                .careerInterests(List.of("Full Stack Engineering", "Backend Architecture", "Cloud SaaS"))
                .createdAt(now)
                .updatedAt(now)
                .build();
        p1.setProfileCompletion(ProfileCompletionUtil.calculate(p1, false));

        StudentProfile p2 = StudentProfile.builder()
                .userId(student2.getId())
                .fullName(student2.getFullName())
                .email(student2.getEmail())
                .phone("+91 98220 11456")
                .location("Pune, Maharashtra")
                .bio("B.Tech IT senior passionate about microservices, cloud-native Java, and distributed data systems.")
                .targetRole("Backend Engineer")
                .college("COEP Technological University, Pune")
                .degree("B.Tech")
                .branch("Information Technology")
                .graduationYear("2026")
                .cgpa("9.12")
                .technicalSkills(List.of(
                        StudentProfile.SkillEntry.builder().name("Java").level(88).category("Backend").build(),
                        StudentProfile.SkillEntry.builder().name("Spring Boot").level(85).category("Backend").build(),
                        StudentProfile.SkillEntry.builder().name("MongoDB").level(78).category("Database").build(),
                        StudentProfile.SkillEntry.builder().name("React").level(74).category("Frontend").build(),
                        StudentProfile.SkillEntry.builder().name("Docker").level(76).category("DevOps").build()
                ))
                .projects(List.of(
                        StudentProfile.ProjectEntry.builder()
                                .id("proj-r1")
                                .title("Microservices Order Gateway")
                                .stack(List.of("Java", "Spring Boot", "Docker"))
                                .summary("API gateway and order processing pipeline with automated health checks.")
                                .year("2026")
                                .build()
                ))
                .experiences(List.of(
                        StudentProfile.ExperienceEntry.builder()
                                .id("exp-r1")
                                .role("Summer SWE Intern")
                                .company("Persistent Systems")
                                .duration("May 2025 – Jul 2025")
                                .location("Pune")
                                .description("Implemented Spring Boot APIs and automated integration test suites.")
                                .build()
                ))
                .createdAt(now)
                .updatedAt(now)
                .build();
        p2.setProfileCompletion(ProfileCompletionUtil.calculate(p2, false));

        studentProfileRepository.saveAll(List.of(p1, p2));
    }

    private void seedRecruiterProfilesIfEmpty(User recruiter, User pendingRecruiter, Instant now) {
        if (recruiterProfileRepository.count() > 0) {
            return;
        }

        recruiterProfileRepository.saveAll(List.of(
                RecruiterProfile.builder()
                        .userId(recruiter.getId())
                        .companyName("Razorpay Software Pvt. Ltd.")
                        .description("Razorpay powers payments, banking, and payroll infrastructure for millions of businesses across India.")
                        .website("https://razorpay.com")
                        .industry("FinTech & Developer Infrastructure")
                        .headquarters("Bengaluru, Karnataka")
                        .companySize("2,500–5,000 employees")
                        .foundedYear("2014")
                        .contactName(recruiter.getFullName())
                        .contactTitle("Lead Technical Recruiter")
                        .contactEmail(recruiter.getEmail())
                        .contactPhone("+91 80 4567 8900")
                        .registrationNumber("U72900KA2014PTC073812")
                        .hiringFocus(List.of("Full Stack Engineering", "Java Backend", "Frontend React"))
                        .verificationStatus(VerificationStatus.APPROVED)
                        .verifiedAt(now)
                        .createdAt(now)
                        .updatedAt(now)
                        .build(),
                RecruiterProfile.builder()
                        .userId(pendingRecruiter.getId())
                        .companyName("FinStack Technologies Pvt. Ltd.")
                        .description("B2B treasury automation and real-time reconciliation SaaS platform for high-growth startups.")
                        .website("https://finstack.demo")
                        .industry("FinTech SaaS")
                        .headquarters("Hyderabad, Telangana")
                        .companySize("120–250 employees")
                        .foundedYear("2021")
                        .contactName(pendingRecruiter.getFullName())
                        .contactTitle("Talent Acquisition Lead")
                        .contactEmail(pendingRecruiter.getEmail())
                        .contactPhone("+91 40 3322 1100")
                        .registrationNumber("U72900TS2021PTC148201")
                        .hiringFocus(List.of("Backend Engineer", "Product Engineering"))
                        .verificationStatus(VerificationStatus.PENDING)
                        .createdAt(now)
                        .updatedAt(now)
                        .build()
        ));
    }

    private List<Job> seedJobsIfEmpty(User recruiter, User pendingRecruiter, Instant now) {
        if (jobRepository.count() > 0) {
            return jobRepository.findAllByOrderByCreatedAtDesc();
        }

        List<Job> jobs = List.of(
                Job.builder()
                        .recruiterId(recruiter.getId())
                        .companyName("Razorpay Software Pvt. Ltd.")
                        .companyInitials("RS")
                        .title("Full Stack Engineer (New Grad)")
                        .description("Join the Merchant Dashboard squad to build high-reliability settlement workflows, real-time analytics panels, and scalable payment APIs.")
                        .requirements("B.Tech / B.E. in CSE or IT with strong React, Java, Spring Boot, and database fundamentals.")
                        .skills(List.of("React", "Java", "Spring Boot", "MongoDB", "JavaScript"))
                        .location("Bengaluru, Karnataka")
                        .workMode("Hybrid")
                        .jobType("Full-Time")
                        .experienceLevel("0–1 Years")
                        .salaryMin(12.0)
                        .salaryMax(18.0)
                        .salaryUnit("LPA")
                        .openings(5)
                        .deadline("2026-12-28")
                        .status(JobStatus.ACTIVE)
                        .approvalStatus(ApprovalStatus.APPROVED)
                        .applicantsCount(1)
                        .createdAt(now.minus(3, ChronoUnit.DAYS))
                        .updatedAt(now.minus(3, ChronoUnit.DAYS))
                        .build(),
                Job.builder()
                        .recruiterId(recruiter.getId())
                        .companyName("Razorpay Software Pvt. Ltd.")
                        .companyInitials("RS")
                        .title("Java Backend Developer (Campus 2026)")
                        .description("Design low-latency REST microservices, idempotent payment webhooks, and resilient database pipelines.")
                        .requirements("Hands-on Java 21, Spring Boot, REST API design, and strong problem-solving skills.")
                        .skills(List.of("Java", "Spring Boot", "MongoDB", "Docker", "REST APIs"))
                        .location("Bengaluru, Karnataka")
                        .workMode("On-site")
                        .jobType("Full-Time")
                        .experienceLevel("Fresher")
                        .salaryMin(14.0)
                        .salaryMax(20.0)
                        .salaryUnit("LPA")
                        .openings(4)
                        .deadline("2026-12-30")
                        .status(JobStatus.ACTIVE)
                        .approvalStatus(ApprovalStatus.APPROVED)
                        .applicantsCount(1)
                        .createdAt(now.minus(2, ChronoUnit.DAYS))
                        .updatedAt(now.minus(2, ChronoUnit.DAYS))
                        .build(),
                Job.builder()
                        .recruiterId(recruiter.getId())
                        .companyName("Razorpay Software Pvt. Ltd.")
                        .companyInitials("RS")
                        .title("Frontend Engineer Intern (6 Months)")
                        .description("Craft accessible, high-performance React & Tailwind interfaces for merchant onboarding and payouts.")
                        .requirements("Final-year B.Tech student proficient in React, JavaScript, Tailwind CSS, and Git.")
                        .skills(List.of("React", "JavaScript", "Tailwind CSS", "Git"))
                        .location("Remote (India)")
                        .workMode("Remote")
                        .jobType("Internship")
                        .experienceLevel("Fresher")
                        .salaryMin(45000.0)
                        .salaryMax(60000.0)
                        .salaryUnit("Month")
                        .openings(6)
                        .deadline("2026-12-22")
                        .status(JobStatus.ACTIVE)
                        .approvalStatus(ApprovalStatus.APPROVED)
                        .applicantsCount(0)
                        .createdAt(now.minus(1, ChronoUnit.DAYS))
                        .updatedAt(now.minus(1, ChronoUnit.DAYS))
                        .build(),
                Job.builder()
                        .recruiterId(pendingRecruiter.getId())
                        .companyName("FinStack Technologies Pvt. Ltd.")
                        .companyInitials("FT")
                        .title("Associate Platform Engineer")
                        .description("Build multi-tenant treasury ledger integrations and automated reconciliation workflows.")
                        .requirements("Strong Java/Spring Boot or Node.js background with MongoDB or SQL exposure.")
                        .skills(List.of("Java", "Spring Boot", "MongoDB", "React"))
                        .location("Hyderabad, Telangana")
                        .workMode("Hybrid")
                        .jobType("Full-Time")
                        .experienceLevel("0–2 Years")
                        .salaryMin(10.0)
                        .salaryMax(14.0)
                        .salaryUnit("LPA")
                        .openings(3)
                        .deadline("2026-12-31")
                        .status(JobStatus.ACTIVE)
                        .approvalStatus(ApprovalStatus.PENDING)
                        .applicantsCount(0)
                        .createdAt(now)
                        .updatedAt(now)
                        .build()
        );

        return jobRepository.saveAll(jobs);
    }

    private void seedApplicationsIfEmpty(User student, User student2, List<Job> jobs, Instant now) {
        if (applicationRepository.count() > 0 || jobs.isEmpty()) {
            return;
        }

        Job firstJob = jobs.get(0);
        Job secondJob = jobs.size() > 1 ? jobs.get(1) : firstJob;

        applicationRepository.saveAll(List.of(
                Application.builder()
                        .jobId(firstJob.getId())
                        .studentId(student.getId())
                        .recruiterId(firstJob.getRecruiterId())
                        .jobTitle(firstJob.getTitle())
                        .companyName(firstJob.getCompanyName())
                        .studentName(student.getFullName())
                        .studentEmail(student.getEmail())
                        .coverNote("Excited to contribute full-stack React and Spring Boot skills to Razorpay's Merchant Dashboard team.")
                        .status(ApplicationStatus.SHORTLISTED)
                        .recruiterNotes("Strong Capstone project alignment and solid React/Spring Boot stack.")
                        .interviewDate("2026-12-10 11:00 AM")
                        .appliedAt(now.minus(1, ChronoUnit.DAYS))
                        .updatedAt(now)
                        .build(),
                Application.builder()
                        .jobId(secondJob.getId())
                        .studentId(student2.getId())
                        .recruiterId(secondJob.getRecruiterId())
                        .jobTitle(secondJob.getTitle())
                        .companyName(secondJob.getCompanyName())
                        .studentName(student2.getFullName())
                        .studentEmail(student2.getEmail())
                        .coverNote("Experienced with Java microservices and automated integration testing.")
                        .status(ApplicationStatus.INTERVIEW)
                        .recruiterNotes("Scheduled for technical architecture round.")
                        .interviewDate("2026-12-11 02:30 PM")
                        .appliedAt(now.minus(1, ChronoUnit.DAYS))
                        .updatedAt(now)
                        .build()
        ));
    }
}
