package com.careeros.backend.service;

import com.careeros.backend.dto.AiAssistantDtos;
import com.careeros.backend.dto.AiIntegrationDto;
import com.careeros.backend.dto.ApplicationDto;
import com.careeros.backend.dto.ApplyJobRequest;
import com.careeros.backend.dto.JobDto;
import com.careeros.backend.dto.ResumeDto;
import com.careeros.backend.dto.StudentDashboardDto;
import com.careeros.backend.dto.StudentProfileDto;
import com.careeros.backend.dto.StudentProfileRequest;
import com.careeros.backend.exception.BadRequestException;
import com.careeros.backend.exception.DuplicateResourceException;
import com.careeros.backend.exception.ResourceNotFoundException;
import com.careeros.backend.model.Application;
import com.careeros.backend.model.ApplicationStatus;
import com.careeros.backend.model.ApprovalStatus;
import com.careeros.backend.model.Job;
import com.careeros.backend.model.JobStatus;
import com.careeros.backend.model.Notification;
import com.careeros.backend.model.Resume;
import com.careeros.backend.model.Role;
import com.careeros.backend.model.StudentProfile;
import com.careeros.backend.model.User;
import com.careeros.backend.repository.ApplicationRepository;
import com.careeros.backend.repository.JobRepository;
import com.careeros.backend.repository.NotificationRepository;
import com.careeros.backend.repository.ResumeRepository;
import com.careeros.backend.repository.StudentProfileRepository;
import com.careeros.backend.repository.UserRepository;
import com.careeros.backend.util.InitialsUtil;
import com.careeros.backend.util.ProfileCompletionUtil;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class StudentService {

    private final StudentProfileRepository studentProfileRepository;
    private final ResumeRepository resumeRepository;
    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final ResumeStorageService resumeStorageService;

    public StudentService(
            StudentProfileRepository studentProfileRepository,
            ResumeRepository resumeRepository,
            JobRepository jobRepository,
            ApplicationRepository applicationRepository,
            UserRepository userRepository,
            NotificationRepository notificationRepository,
            ResumeStorageService resumeStorageService
    ) {
        this.studentProfileRepository = studentProfileRepository;
        this.resumeRepository = resumeRepository;
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.resumeStorageService = resumeStorageService;
    }

    public StudentProfileDto getProfile(User user) {
        StudentProfile profile = getOrCreateProfile(user);
        boolean hasResume = resumeRepository.findByUserId(user.getId()).isPresent();
        int completion = ProfileCompletionUtil.calculate(profile, hasResume);
        if (profile.getProfileCompletion() != completion) {
            profile.setProfileCompletion(completion);
            profile = studentProfileRepository.save(profile);
        }
        return StudentProfileDto.from(profile, hasResume);
    }

    public StudentProfileDto updateProfile(User user, StudentProfileRequest request) {
        StudentProfile profile = getOrCreateProfile(user);
        Instant now = Instant.now();

        profile.setFullName(request.getFullName().trim());
        profile.setPhone(trimOrNull(request.getPhone()));
        profile.setLocation(trimOrNull(request.getLocation()));
        profile.setBio(trimOrNull(request.getBio()));
        profile.setTargetRole(trimOrNull(request.getTargetRole()));
        profile.setGithubUrl(trimOrNull(request.getGithubUrl()));
        profile.setLinkedinUrl(trimOrNull(request.getLinkedinUrl()));
        profile.setPortfolioUrl(trimOrNull(request.getPortfolioUrl()));
        profile.setCollege(request.getCollege().trim());
        profile.setDegree(request.getDegree().trim());
        profile.setBranch(request.getBranch().trim());
        profile.setGraduationYear(trimOrNull(request.getGraduationYear()));
        profile.setCgpa(trimOrNull(request.getCgpa()));

        profile.setEducations(request.getEducations() != null ? request.getEducations() : new ArrayList<>());
        profile.setTechnicalSkills(request.getTechnicalSkills() != null ? request.getTechnicalSkills() : new ArrayList<>());
        profile.setSoftSkills(request.getSoftSkills() != null ? request.getSoftSkills() : new ArrayList<>());
        profile.setProjects(request.getProjects() != null ? request.getProjects() : new ArrayList<>());
        profile.setCertifications(request.getCertifications() != null ? request.getCertifications() : new ArrayList<>());
        profile.setExperiences(request.getExperiences() != null ? request.getExperiences() : new ArrayList<>());
        profile.setCareerInterests(request.getCareerInterests() != null ? request.getCareerInterests() : new ArrayList<>());

        boolean hasResume = resumeRepository.findByUserId(user.getId()).isPresent();
        profile.setProfileCompletion(ProfileCompletionUtil.calculate(profile, hasResume));
        profile.setUpdatedAt(now);

        StudentProfile saved = studentProfileRepository.save(profile);

        // Keep core User display metadata synchronized
        user.setFullName(saved.getFullName());
        user.setAvatarInitials(InitialsUtil.fromName(saved.getFullName()));
        user.setSubtitle(saved.getDegree() + " • " + saved.getBranch());
        user.setOrganization(saved.getCollege());
        user.setUpdatedAt(now);
        userRepository.save(user);

        return StudentProfileDto.from(saved, hasResume);
    }

    public Optional<ResumeDto> getResume(User user) {
        return resumeRepository.findByUserId(user.getId()).map(ResumeDto::from);
    }

    public ResumeDto uploadOrReplaceResume(User user, MultipartFile file) {
        ResumeStorageService.StoredFile stored = resumeStorageService.storePdf(file, user.getId());
        Instant now = Instant.now();

        Optional<Resume> existingOpt = resumeRepository.findByUserId(user.getId());
        Resume resume;
        if (existingOpt.isPresent()) {
            resume = existingOpt.get();
            resumeStorageService.deleteQuietly(resume.getStoredFileName());
            resume.setFileName(stored.originalName());
            resume.setStoredFileName(stored.storedFileName());
            resume.setContentType(stored.contentType());
            resume.setFileSize(stored.fileSize());
            resume.setUpdatedAt(now);
            resume.setAiAnalysisStatus("NOT_CONNECTED");
            resume.setAiIntegrationNote("Ready for AI/ML Resume Analysis API integration.");
        } else {
            resume = Resume.builder()
                    .userId(user.getId())
                    .fileName(stored.originalName())
                    .storedFileName(stored.storedFileName())
                    .contentType(stored.contentType())
                    .fileSize(stored.fileSize())
                    .uploadedAt(now)
                    .updatedAt(now)
                    .aiAnalysisStatus("NOT_CONNECTED")
                    .aiIntegrationNote("Ready for AI/ML Resume Analysis API integration.")
                    .build();
        }

        Resume saved = resumeRepository.save(resume);
        refreshProfileCompletion(user, true);
        return ResumeDto.from(saved);
    }

    public ResumeFilePayload loadResumeFile(User user) {
        Resume resume = resumeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("No resume has been uploaded yet."));
        Resource resource = resumeStorageService.loadAsResource(resume.getStoredFileName());
        return new ResumeFilePayload(resume, resource);
    }

    public void deleteResume(User user) {
        Resume resume = resumeRepository.findByUserId(user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("No resume found to delete."));
        resumeStorageService.deleteQuietly(resume.getStoredFileName());
        resumeRepository.delete(resume);
        refreshProfileCompletion(user, false);
    }

    public List<ApplicationDto> getApplications(User user) {
        return applicationRepository.findByStudentIdOrderByAppliedAtDesc(user.getId())
                .stream()
                .map(ApplicationDto::from)
                .toList();
    }

    public ApplicationDto applyToJob(User user, ApplyJobRequest request) {
        Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job posting not found."));

        if (job.getStatus() != JobStatus.ACTIVE || job.getApprovalStatus() != ApprovalStatus.APPROVED) {
            throw new BadRequestException("This job posting is not currently accepting applications.");
        }

        if (applicationRepository.existsByJobIdAndStudentId(job.getId(), user.getId())) {
            throw new DuplicateResourceException("You have already applied to this job.");
        }

        Optional<Resume> resumeOpt = resumeRepository.findByUserId(user.getId());
        Instant now = Instant.now();

        Application application = Application.builder()
                .jobId(job.getId())
                .studentId(user.getId())
                .recruiterId(job.getRecruiterId())
                .jobTitle(job.getTitle())
                .companyName(job.getCompanyName())
                .studentName(user.getFullName())
                .studentEmail(user.getEmail())
                .resumeId(resumeOpt.map(Resume::getId).orElse(null))
                .resumeFileName(resumeOpt.map(Resume::getFileName).orElse(null))
                .coverNote(trimOrNull(request.getCoverNote()))
                .status(ApplicationStatus.APPLIED)
                .appliedAt(now)
                .updatedAt(now)
                .build();

        Application saved = applicationRepository.save(application);

        job.setApplicantsCount(job.getApplicantsCount() + 1);
        job.setUpdatedAt(now);
        jobRepository.save(job);

        notificationRepository.save(Notification.builder()
                .userId(job.getRecruiterId())
                .role(Role.RECRUITER)
                .category("New Application")
                .title(user.getFullName() + " applied for " + job.getTitle())
                .message("Review candidate profile and update application stage.")
                .actionPath("/recruiter/applications")
                .read(false)
                .createdAt(now)
                .build());

        return ApplicationDto.from(saved);
    }

    public StudentDashboardDto getDashboard(User user) {
        StudentProfile profile = getOrCreateProfile(user);
        Optional<Resume> resumeOpt = resumeRepository.findByUserId(user.getId());
        boolean hasResume = resumeOpt.isPresent();
        int completion = ProfileCompletionUtil.calculate(profile, hasResume);

        List<Application> applications = applicationRepository.findByStudentIdOrderByAppliedAtDesc(user.getId());
        Map<String, Long> statusCounts = new LinkedHashMap<>();
        for (ApplicationStatus st : ApplicationStatus.values()) {
            statusCounts.put(st.getDisplayLabel(), 0L);
        }
        for (Application app : applications) {
            String key = app.getStatus() != null ? app.getStatus().getDisplayLabel() : "Applied";
            statusCounts.put(key, statusCounts.getOrDefault(key, 0L) + 1L);
        }

        long shortlistedOrInterview = applications.stream()
                .filter(a -> a.getStatus() == ApplicationStatus.SHORTLISTED || a.getStatus() == ApplicationStatus.INTERVIEW)
                .count();

        List<Job> activeApprovedJobs = jobRepository.findByStatusAndApprovalStatusOrderByCreatedAtDesc(
                JobStatus.ACTIVE,
                ApprovalStatus.APPROVED
        );
        Set<String> appliedIds = applications.stream().map(Application::getJobId).collect(Collectors.toSet());

        Set<String> studentSkills = profile.getTechnicalSkills() != null
                ? profile.getTechnicalSkills().stream()
                        .map(s -> s.getName() != null ? s.getName().toLowerCase(Locale.ROOT) : "")
                        .collect(Collectors.toSet())
                : Set.of();

        List<JobDto> recommendedJobs = activeApprovedJobs.stream()
                .sorted((a, b) -> Integer.compare(
                        countSkillOverlap(b, studentSkills),
                        countSkillOverlap(a, studentSkills)
                ))
                .limit(4)
                .map(j -> JobDto.from(j, appliedIds.contains(j.getId())))
                .toList();

        List<StudentDashboardDto.ActivityItem> activities = new ArrayList<>();
        applications.stream()
                .filter(a -> a.getInterviewDate() != null && !a.getInterviewDate().isBlank())
                .limit(3)
                .forEach(a -> activities.add(StudentDashboardDto.ActivityItem.builder()
                        .id("int-" + a.getId())
                        .title("Interview: " + a.getJobTitle())
                        .subtitle(a.getCompanyName() + " • " + a.getStatus().getDisplayLabel())
                        .dateLabel(a.getInterviewDate())
                        .type("interview")
                        .build()));

        activeApprovedJobs.stream()
                .filter(j -> j.getDeadline() != null && !j.getDeadline().isBlank() && !appliedIds.contains(j.getId()))
                .limit(3)
                .forEach(j -> activities.add(StudentDashboardDto.ActivityItem.builder()
                        .id("job-" + j.getId())
                        .title("Application Deadline: " + j.getTitle())
                        .subtitle(j.getCompanyName() + " • " + j.getLocation())
                        .dateLabel(j.getDeadline())
                        .type("deadline")
                        .build()));

        return StudentDashboardDto.builder()
                .profileCompletion(completion)
                .hasResume(hasResume)
                .resumeFileName(resumeOpt.map(Resume::getFileName).orElse(null))
                .totalApplications(applications.size())
                .shortlistedOrInterviewCount(shortlistedOrInterview)
                .activeJobsCount(activeApprovedJobs.size())
                .applicationStatusCounts(statusCounts)
                .recommendedJobs(recommendedJobs)
                .skillsOverview(profile.getTechnicalSkills())
                .upcomingActivities(activities)
                .build();
    }

    public AiIntegrationDto getSkillGapPlaceholder(User user) {
        StudentProfile profile = getOrCreateProfile(user);
        List<String> currentSkills = profile.getTechnicalSkills() != null
                ? profile.getTechnicalSkills().stream().map(StudentProfile.SkillEntry::getName).toList()
                : List.of();

        return AiIntegrationDto.builder()
                .connected(false)
                .integrationPoint("AI/ML Skill-Gap Service (/api/ai/skill-gap)")
                .status("PLACEHOLDER_AWAITING_AI_API")
                .message("Skill-gap analysis will be powered by the AI/ML teammate's service once connected.")
                .targetRole(profile.getTargetRole() != null ? profile.getTargetRole() : "Not specified")
                .currentSkills(currentSkills)
                .items(List.of(
                        AiIntegrationDto.PlaceholderItem.builder()
                                .title("Role Benchmark Comparison")
                                .detail("Compares your stored MongoDB profile skills against target role requirements.")
                                .tag("AI/ML Integration Point")
                                .build(),
                        AiIntegrationDto.PlaceholderItem.builder()
                                .title("Resume Keyword Extraction")
                                .detail("Links with uploaded PDF resume to detect missing industry skills.")
                                .tag("Awaiting Model Endpoint")
                                .build()
                ))
                .build();
    }

    public AiIntegrationDto getLearningRoadmapPlaceholder(User user) {
        StudentProfile profile = getOrCreateProfile(user);
        List<String> currentSkills = profile.getTechnicalSkills() != null
                ? profile.getTechnicalSkills().stream().map(StudentProfile.SkillEntry::getName).toList()
                : List.of();

        return AiIntegrationDto.builder()
                .connected(false)
                .integrationPoint("AI/ML Learning Roadmap Service (/api/ai/roadmap)")
                .status("PLACEHOLDER_AWAITING_AI_API")
                .message("Personalized learning roadmap generation is reserved for the AI/ML teammate's API.")
                .targetRole(profile.getTargetRole() != null ? profile.getTargetRole() : "Not specified")
                .currentSkills(currentSkills)
                .items(List.of(
                        AiIntegrationDto.PlaceholderItem.builder()
                                .title("Milestone Sequencing")
                                .detail("Dynamic weekly learning tasks based on skill gaps and placement timeline.")
                                .tag("AI/ML Integration Point")
                                .build(),
                        AiIntegrationDto.PlaceholderItem.builder()
                                .title("Project & Assessment Recommendations")
                                .detail("Curated practice modules aligned with active recruiter openings.")
                                .tag("Awaiting Model Endpoint")
                                .build()
                ))
                .build();
    }

    public AiAssistantDtos.ChatResponse queryAiAssistantPlaceholder(User user, AiAssistantDtos.ChatRequest request) {
        return AiAssistantDtos.ChatResponse.builder()
                .connected(false)
                .integrationEndpoint("POST /api/student/ai/assistant -> AI/ML Assistant Service")
                .status("NOT_CONNECTED")
                .reply("AI Career Assistant API is not yet connected. Your message was received at the CareerOS backend integration endpoint and is ready to forward to the AI/ML teammate's model service once configured.")
                .timestamp(Instant.now())
                .build();
    }

    private StudentProfile getOrCreateProfile(User user) {
        return studentProfileRepository.findByUserId(user.getId()).orElseGet(() -> {
            Instant now = Instant.now();
            StudentProfile created = StudentProfile.builder()
                    .userId(user.getId())
                    .fullName(user.getFullName())
                    .email(user.getEmail())
                    .college(user.getOrganization())
                    .degree("B.Tech")
                    .branch("Computer Science & Engineering")
                    .createdAt(now)
                    .updatedAt(now)
                    .build();
            created.setProfileCompletion(ProfileCompletionUtil.calculate(created, false));
            return studentProfileRepository.save(created);
        });
    }

    private void refreshProfileCompletion(User user, boolean hasResume) {
        StudentProfile profile = getOrCreateProfile(user);
        profile.setProfileCompletion(ProfileCompletionUtil.calculate(profile, hasResume));
        profile.setUpdatedAt(Instant.now());
        studentProfileRepository.save(profile);
    }

    private int countSkillOverlap(Job job, Set<String> studentSkills) {
        if (job.getSkills() == null || studentSkills.isEmpty()) {
            return 0;
        }
        int matches = 0;
        for (String s : job.getSkills()) {
            if (s != null && studentSkills.contains(s.toLowerCase(Locale.ROOT))) {
                matches++;
            }
        }
        return matches;
    }

    private String trimOrNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    public record ResumeFilePayload(Resume resume, Resource resource) {
    }
}
