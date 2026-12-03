package com.careeros.backend.service;

import com.careeros.backend.dto.ApplicationDto;
import com.careeros.backend.dto.JobDto;
import com.careeros.backend.dto.RecruiterDtos;
import com.careeros.backend.exception.BadRequestException;
import com.careeros.backend.exception.ResourceNotFoundException;
import com.careeros.backend.exception.UnauthorizedException;
import com.careeros.backend.model.Application;
import com.careeros.backend.model.ApplicationStatus;
import com.careeros.backend.model.ApprovalStatus;
import com.careeros.backend.model.Job;
import com.careeros.backend.model.JobStatus;
import com.careeros.backend.model.Notification;
import com.careeros.backend.model.RecruiterProfile;
import com.careeros.backend.model.Resume;
import com.careeros.backend.model.Role;
import com.careeros.backend.model.StudentProfile;
import com.careeros.backend.model.User;
import com.careeros.backend.model.VerificationStatus;
import com.careeros.backend.repository.ApplicationRepository;
import com.careeros.backend.repository.JobRepository;
import com.careeros.backend.repository.NotificationRepository;
import com.careeros.backend.repository.RecruiterProfileRepository;
import com.careeros.backend.repository.ResumeRepository;
import com.careeros.backend.repository.StudentProfileRepository;
import com.careeros.backend.repository.UserRepository;
import com.careeros.backend.util.InitialsUtil;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class RecruiterService {

    private final RecruiterProfileRepository recruiterProfileRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final StudentProfileRepository studentProfileRepository;
    private final ResumeRepository resumeRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final ResumeStorageService resumeStorageService;

    public RecruiterService(
            RecruiterProfileRepository recruiterProfileRepository,
            JobRepository jobRepository,
            ApplicationRepository applicationRepository,
            StudentProfileRepository studentProfileRepository,
            ResumeRepository resumeRepository,
            UserRepository userRepository,
            NotificationRepository notificationRepository,
            ResumeStorageService resumeStorageService
    ) {
        this.recruiterProfileRepository = recruiterProfileRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.studentProfileRepository = studentProfileRepository;
        this.resumeRepository = resumeRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.resumeStorageService = resumeStorageService;
    }

    public RecruiterDtos.ProfileDto getProfile(User user) {
        return RecruiterDtos.ProfileDto.from(getOrCreateProfile(user));
    }

    public RecruiterDtos.ProfileDto updateProfile(User user, RecruiterDtos.ProfileRequest request) {
        RecruiterProfile profile = getOrCreateProfile(user);
        Instant now = Instant.now();

        profile.setCompanyName(request.getCompanyName().trim());
        profile.setDescription(trimOrNull(request.getDescription()));
        profile.setWebsite(trimOrNull(request.getWebsite()));
        profile.setIndustry(request.getIndustry().trim());
        profile.setHeadquarters(trimOrNull(request.getHeadquarters()));
        profile.setCompanySize(trimOrNull(request.getCompanySize()));
        profile.setFoundedYear(trimOrNull(request.getFoundedYear()));
        profile.setContactName(request.getContactName().trim());
        profile.setContactTitle(trimOrNull(request.getContactTitle()));
        profile.setContactEmail(trimOrNull(request.getContactEmail()) != null
                ? request.getContactEmail().trim()
                : user.getEmail());
        profile.setContactPhone(trimOrNull(request.getContactPhone()));
        profile.setRegistrationNumber(trimOrNull(request.getRegistrationNumber()));
        profile.setHiringFocus(request.getHiringFocus() != null ? request.getHiringFocus() : new ArrayList<>());
        profile.setUpdatedAt(now);

        RecruiterProfile saved = recruiterProfileRepository.save(profile);

        // Keep User summary synchronized
        user.setFullName(saved.getContactName());
        user.setAvatarInitials(InitialsUtil.fromName(saved.getContactName()));
        user.setOrganization(saved.getCompanyName());
        user.setSubtitle((saved.getContactTitle() != null ? saved.getContactTitle() : "Recruiter")
                + " • " + saved.getCompanyName());
        user.setUpdatedAt(now);
        userRepository.save(user);

        return RecruiterDtos.ProfileDto.from(saved);
    }

    public RecruiterDtos.DashboardDto getDashboard(User user) {
        RecruiterProfile profile = getOrCreateProfile(user);
        List<Job> jobs = jobRepository.findByRecruiterIdOrderByCreatedAtDesc(user.getId());
        List<Application> applications = applicationRepository.findByRecruiterIdOrderByAppliedAtDesc(user.getId());

        long activeJobsCount = jobs.stream().filter(j -> j.getStatus() == JobStatus.ACTIVE).count();
        long shortlistedCount = applications.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.SHORTLISTED)
                .count();
        List<ApplicationDto> upcomingInterviews = applications.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.INTERVIEW
                        || (a.getInterviewDate() != null && !a.getInterviewDate().isBlank()))
                .limit(5)
                .map(ApplicationDto::from)
                .toList();

        long interviewsCount = applications.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.INTERVIEW
                        || (a.getInterviewDate() != null && !a.getInterviewDate().isBlank()))
                .count();

        Map<String, Long> breakdown = buildStatusCounts(applications);

        return RecruiterDtos.DashboardDto.builder()
                .activeJobsCount(activeJobsCount)
                .totalJobsCount(jobs.size())
                .totalApplications(applications.size())
                .shortlistedCount(shortlistedCount)
                .upcomingInterviewsCount(interviewsCount)
                .verificationStatus(profile.getVerificationStatus() != null
                        ? profile.getVerificationStatus().name()
                        : "PENDING")
                .companyName(profile.getCompanyName())
                .statusBreakdown(breakdown)
                .recentApplications(applications.stream().limit(6).map(ApplicationDto::from).toList())
                .upcomingInterviews(upcomingInterviews)
                .build();
    }

    public List<JobDto> getMyJobs(User user) {
        return jobRepository.findByRecruiterIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(job -> JobDto.from(job, false))
                .toList();
    }

    public JobDto createJob(User user, RecruiterDtos.JobRequest request) {
        RecruiterProfile profile = getOrCreateProfile(user);
        Instant now = Instant.now();

        JobStatus jobStatus = parseJobStatus(request.getStatus(), JobStatus.ACTIVE);
        ApprovalStatus approvalStatus = profile.getVerificationStatus() == VerificationStatus.APPROVED
                ? ApprovalStatus.APPROVED
                : ApprovalStatus.PENDING;

        String companyName = profile.getCompanyName() != null && !profile.getCompanyName().isBlank()
                ? profile.getCompanyName()
                : user.getOrganization();

        Job job = Job.builder()
                .recruiterId(user.getId())
                .companyName(companyName)
                .companyInitials(InitialsUtil.fromName(companyName))
                .title(request.getTitle().trim())
                .description(request.getDescription().trim())
                .requirements(trimOrNull(request.getRequirements()))
                .skills(cleanSkills(request.getSkills()))
                .location(request.getLocation().trim())
                .workMode(defaultIfBlank(request.getWorkMode(), "Hybrid"))
                .jobType(defaultIfBlank(request.getJobType(), "Full-Time"))
                .experienceLevel(defaultIfBlank(request.getExperienceLevel(), "Fresher"))
                .salaryMin(request.getSalaryMin())
                .salaryMax(request.getSalaryMax())
                .salaryUnit(defaultIfBlank(request.getSalaryUnit(), "LPA"))
                .openings(request.getOpenings() != null ? request.getOpenings() : 1)
                .deadline(trimOrNull(request.getDeadline()))
                .status(jobStatus)
                .approvalStatus(approvalStatus)
                .applicantsCount(0)
                .createdAt(now)
                .updatedAt(now)
                .build();

        return JobDto.from(jobRepository.save(job), false);
    }

    public JobDto updateJob(User user, String jobId, RecruiterDtos.JobRequest request) {
        Job job = findOwnedJob(user, jobId);
        job.setTitle(request.getTitle().trim());
        job.setDescription(request.getDescription().trim());
        job.setRequirements(trimOrNull(request.getRequirements()));
        job.setSkills(cleanSkills(request.getSkills()));
        job.setLocation(request.getLocation().trim());
        job.setWorkMode(defaultIfBlank(request.getWorkMode(), "Hybrid"));
        job.setJobType(defaultIfBlank(request.getJobType(), "Full-Time"));
        job.setExperienceLevel(defaultIfBlank(request.getExperienceLevel(), "Fresher"));
        job.setSalaryMin(request.getSalaryMin());
        job.setSalaryMax(request.getSalaryMax());
        job.setSalaryUnit(defaultIfBlank(request.getSalaryUnit(), "LPA"));
        job.setOpenings(request.getOpenings() != null ? request.getOpenings() : 1);
        job.setDeadline(trimOrNull(request.getDeadline()));
        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            job.setStatus(parseJobStatus(request.getStatus(), job.getStatus()));
        }
        job.setUpdatedAt(Instant.now());

        return JobDto.from(jobRepository.save(job), false);
    }

    public void deleteJob(User user, String jobId) {
        Job job = findOwnedJob(user, jobId);
        applicationRepository.deleteByJobId(job.getId());
        jobRepository.delete(job);
    }

    public List<RecruiterDtos.CandidateDto> getCandidates(
            User user,
            String query,
            String skill,
            String experienceFilter
    ) {
        List<Application> applications = applicationRepository.findByRecruiterIdOrderByAppliedAtDesc(user.getId());
        if (applications.isEmpty()) {
            return List.of();
        }

        Map<String, List<Application>> appsByStudent = applications.stream()
                .collect(Collectors.groupingBy(
                        Application::getStudentId,
                        LinkedHashMap::new,
                        Collectors.toList()
                ));

        List<String> studentIds = new ArrayList<>(appsByStudent.keySet());
        Map<String, StudentProfile> profilesByUserId = studentProfileRepository.findByUserIdIn(studentIds)
                .stream()
                .collect(Collectors.toMap(StudentProfile::getUserId, Function.identity(), (a, b) -> a));
        Map<String, Resume> resumesByUserId = resumeRepository.findByUserIdIn(studentIds)
                .stream()
                .collect(Collectors.toMap(Resume::getUserId, Function.identity(), (a, b) -> a));

        String qLower = normalize(query);
        String skillLower = normalize(skill);
        String expLower = normalize(experienceFilter);

        List<RecruiterDtos.CandidateDto> candidates = new ArrayList<>();
        for (Map.Entry<String, List<Application>> entry : appsByStudent.entrySet()) {
            String studentId = entry.getKey();
            List<Application> studentApps = entry.getValue();
            Application latestApp = studentApps.get(0);

            StudentProfile profile = profilesByUserId.get(studentId);
            Resume resume = resumesByUserId.get(studentId);

            String fullName = profile != null && profile.getFullName() != null
                    ? profile.getFullName()
                    : latestApp.getStudentName();
            String email = profile != null && profile.getEmail() != null
                    ? profile.getEmail()
                    : latestApp.getStudentEmail();

            List<StudentProfile.SkillEntry> techSkills = profile != null && profile.getTechnicalSkills() != null
                    ? profile.getTechnicalSkills()
                    : List.of();
            List<StudentProfile.ExperienceEntry> experiences = profile != null && profile.getExperiences() != null
                    ? profile.getExperiences()
                    : List.of();

            if (!qLower.isEmpty() && !matchesCandidateQuery(fullName, email, profile, qLower)) {
                continue;
            }
            if (!skillLower.isEmpty() && techSkills.stream()
                    .noneMatch(s -> s.getName() != null && s.getName().toLowerCase(Locale.ROOT).contains(skillLower))) {
                continue;
            }
            if (!expLower.isEmpty() && !matchesExperienceFilter(experiences, expLower)) {
                continue;
            }

            candidates.add(RecruiterDtos.CandidateDto.builder()
                    .studentId(studentId)
                    .fullName(fullName)
                    .email(email)
                    .phone(profile != null ? profile.getPhone() : null)
                    .location(profile != null ? profile.getLocation() : null)
                    .college(profile != null ? profile.getCollege() : null)
                    .degree(profile != null ? profile.getDegree() : null)
                    .branch(profile != null ? profile.getBranch() : null)
                    .graduationYear(profile != null ? profile.getGraduationYear() : null)
                    .cgpa(profile != null ? profile.getCgpa() : null)
                    .targetRole(profile != null ? profile.getTargetRole() : null)
                    .bio(profile != null ? profile.getBio() : null)
                    .githubUrl(profile != null ? profile.getGithubUrl() : null)
                    .linkedinUrl(profile != null ? profile.getLinkedinUrl() : null)
                    .portfolioUrl(profile != null ? profile.getPortfolioUrl() : null)
                    .technicalSkills(techSkills)
                    .softSkills(profile != null ? profile.getSoftSkills() : List.of())
                    .projects(profile != null ? profile.getProjects() : List.of())
                    .certifications(profile != null ? profile.getCertifications() : List.of())
                    .experiences(experiences)
                    .hasResume(resume != null)
                    .resumeFileName(resume != null ? resume.getFileName() : latestApp.getResumeFileName())
                    .applicationsCount(studentApps.size())
                    .appliedJobTitles(studentApps.stream().map(Application::getJobTitle).distinct().toList())
                    .applicationStatuses(studentApps.stream()
                            .map(a -> a.getStatus() != null ? a.getStatus().getDisplayLabel() : "Applied")
                            .toList())
                    .build());
        }

        return candidates;
    }

    public CandidateResumePayload loadCandidateResume(User recruiter, String studentId) {
        List<Application> apps = applicationRepository.findByRecruiterIdOrderByAppliedAtDesc(recruiter.getId());
        boolean hasAppliedToRecruiter = apps.stream().anyMatch(a -> studentId.equals(a.getStudentId()));
        if (!hasAppliedToRecruiter) {
            throw new UnauthorizedException("You can only inspect resumes of candidates who applied to your jobs.");
        }
        Resume resume = resumeRepository.findByUserId(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("This candidate has not uploaded a PDF resume."));
        Resource resource = resumeStorageService.loadAsResource(resume.getStoredFileName());
        return new CandidateResumePayload(resume, resource);
    }

    public List<ApplicationDto> getApplications(User user, String jobId, String status) {
        List<Application> apps = (jobId != null && !jobId.isBlank() && !"all".equalsIgnoreCase(jobId))
                ? applicationRepository.findByJobIdOrderByAppliedAtDesc(jobId).stream()
                        .filter(a -> user.getId().equals(a.getRecruiterId()))
                        .toList()
                : applicationRepository.findByRecruiterIdOrderByAppliedAtDesc(user.getId());

        if (status != null && !status.isBlank() && !"all".equalsIgnoreCase(status)) {
            ApplicationStatus target = parseApplicationStatus(status);
            apps = apps.stream().filter(a -> a.getStatus() == target).toList();
        }

        return apps.stream().map(ApplicationDto::from).toList();
    }

    public ApplicationDto updateApplicationStatus(
            User user,
            String applicationId,
            RecruiterDtos.UpdateApplicationStatusRequest request
    ) {
        Application app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found."));

        if (!user.getId().equals(app.getRecruiterId())) {
            throw new UnauthorizedException("You do not have permission to update this application.");
        }

        ApplicationStatus nextStatus = parseApplicationStatus(request.getStatus());
        app.setStatus(nextStatus);
        if (request.getRecruiterNotes() != null) {
            app.setRecruiterNotes(trimOrNull(request.getRecruiterNotes()));
        }
        if (request.getInterviewDate() != null) {
            app.setInterviewDate(trimOrNull(request.getInterviewDate()));
        }
        app.setUpdatedAt(Instant.now());

        Application saved = applicationRepository.save(app);

        notificationRepository.save(Notification.builder()
                .userId(saved.getStudentId())
                .role(Role.STUDENT)
                .category("Application Update")
                .title(saved.getJobTitle() + " • " + nextStatus.getDisplayLabel())
                .message(saved.getCompanyName() + " updated your application status to "
                        + nextStatus.getDisplayLabel() + ".")
                .actionPath("/student/applications")
                .read(false)
                .createdAt(Instant.now())
                .build());

        return ApplicationDto.from(saved);
    }

    public RecruiterDtos.AnalyticsDto getAnalytics(User user) {
        List<Job> jobs = jobRepository.findByRecruiterIdOrderByCreatedAtDesc(user.getId());
        List<Application> applications = applicationRepository.findByRecruiterIdOrderByAppliedAtDesc(user.getId());

        Map<String, List<Application>> appsByJob = applications.stream()
                .collect(Collectors.groupingBy(Application::getJobId));

        List<RecruiterDtos.JobStatItem> jobStats = jobs.stream().map(job -> {
            List<Application> jobApps = appsByJob.getOrDefault(job.getId(), List.of());
            return RecruiterDtos.JobStatItem.builder()
                    .jobId(job.getId())
                    .jobTitle(job.getTitle())
                    .status(job.getStatus() != null ? job.getStatus().name() : "ACTIVE")
                    .approvalStatus(job.getApprovalStatus() != null ? job.getApprovalStatus().name() : "APPROVED")
                    .totalApplications(jobApps.size())
                    .shortlistedCount(jobApps.stream().filter(a -> a.getStatus() == ApplicationStatus.SHORTLISTED).count())
                    .interviewCount(jobApps.stream().filter(a -> a.getStatus() == ApplicationStatus.INTERVIEW).count())
                    .rejectedCount(jobApps.stream().filter(a -> a.getStatus() == ApplicationStatus.REJECTED).count())
                    .build();
        }).toList();

        return RecruiterDtos.AnalyticsDto.builder()
                .totalJobs(jobs.size())
                .activeJobs(jobs.stream().filter(j -> j.getStatus() == JobStatus.ACTIVE).count())
                .totalApplications(applications.size())
                .shortlistedCount(applications.stream().filter(a -> a.getStatus() == ApplicationStatus.SHORTLISTED).count())
                .interviewCount(applications.stream().filter(a -> a.getStatus() == ApplicationStatus.INTERVIEW).count())
                .rejectedCount(applications.stream().filter(a -> a.getStatus() == ApplicationStatus.REJECTED).count())
                .statusDistribution(buildStatusCounts(applications))
                .jobStats(jobStats)
                .build();
    }

    private RecruiterProfile getOrCreateProfile(User user) {
        return recruiterProfileRepository.findByUserId(user.getId()).orElseGet(() -> {
            Instant now = Instant.now();
            RecruiterProfile created = RecruiterProfile.builder()
                    .userId(user.getId())
                    .companyName(user.getOrganization() != null ? user.getOrganization() : "Partner Company")
                    .industry("Technology")
                    .contactName(user.getFullName())
                    .contactEmail(user.getEmail())
                    .verificationStatus(VerificationStatus.PENDING)
                    .createdAt(now)
                    .updatedAt(now)
                    .build();
            return recruiterProfileRepository.save(created);
        });
    }

    private Job findOwnedJob(User user, String jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job posting not found."));
        if (!user.getId().equals(job.getRecruiterId())) {
            throw new UnauthorizedException("You do not have permission to modify this job posting.");
        }
        return job;
    }

    private Map<String, Long> buildStatusCounts(List<Application> applications) {
        Map<String, Long> counts = new LinkedHashMap<>();
        for (ApplicationStatus st : ApplicationStatus.values()) {
            counts.put(st.getDisplayLabel(), 0L);
        }
        for (Application app : applications) {
            String key = app.getStatus() != null ? app.getStatus().getDisplayLabel() : "Applied";
            counts.put(key, counts.getOrDefault(key, 0L) + 1L);
        }
        return counts;
    }

    private boolean matchesCandidateQuery(String fullName, String email, StudentProfile profile, String qLower) {
        if ((fullName != null && fullName.toLowerCase(Locale.ROOT).contains(qLower))
                || (email != null && email.toLowerCase(Locale.ROOT).contains(qLower))) {
            return true;
        }
        if (profile == null) return false;
        return (profile.getCollege() != null && profile.getCollege().toLowerCase(Locale.ROOT).contains(qLower))
                || (profile.getTargetRole() != null && profile.getTargetRole().toLowerCase(Locale.ROOT).contains(qLower))
                || (profile.getBranch() != null && profile.getBranch().toLowerCase(Locale.ROOT).contains(qLower));
    }

    private boolean matchesExperienceFilter(List<StudentProfile.ExperienceEntry> experiences, String expLower) {
        if ("experienced".equals(expLower)) {
            return !experiences.isEmpty();
        }
        if ("fresher".equals(expLower)) {
            return experiences.isEmpty();
        }
        return experiences.stream().anyMatch(e ->
                (e.getRole() != null && e.getRole().toLowerCase(Locale.ROOT).contains(expLower))
                        || (e.getCompany() != null && e.getCompany().toLowerCase(Locale.ROOT).contains(expLower))
        );
    }

    private JobStatus parseJobStatus(String raw, JobStatus fallback) {
        if (raw == null || raw.isBlank()) return fallback;
        try {
            return JobStatus.valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Unsupported job status: " + raw);
        }
    }

    private ApplicationStatus parseApplicationStatus(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new BadRequestException("Application status is required.");
        }
        try {
            return ApplicationStatus.valueOf(raw.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Unsupported application status: " + raw);
        }
    }

    private List<String> cleanSkills(List<String> skills) {
        if (skills == null) return new ArrayList<>();
        return skills.stream()
                .filter(s -> s != null && !s.isBlank())
                .map(String::trim)
                .distinct()
                .toList();
    }

    private String normalize(String value) {
        if (value == null || value.isBlank() || "all".equalsIgnoreCase(value.trim())) {
            return "";
        }
        return value.trim().toLowerCase(Locale.ROOT);
    }

    private String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String defaultIfBlank(String value, String fallback) {
        return (value == null || value.isBlank()) ? fallback : value.trim();
    }

    public record CandidateResumePayload(Resume resume, Resource resource) {
    }
}
