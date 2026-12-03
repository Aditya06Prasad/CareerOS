package com.careeros.backend.service;

import com.careeros.backend.dto.JobDto;
import com.careeros.backend.exception.ResourceNotFoundException;
import com.careeros.backend.model.ApprovalStatus;
import com.careeros.backend.model.Job;
import com.careeros.backend.model.JobStatus;
import com.careeros.backend.model.User;
import com.careeros.backend.repository.ApplicationRepository;
import com.careeros.backend.repository.JobRepository;
import org.springframework.stereotype.Service;

import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final ApplicationRepository applicationRepository;

    public JobService(JobRepository jobRepository, ApplicationRepository applicationRepository) {
        this.jobRepository = jobRepository;
        this.applicationRepository = applicationRepository;
    }

    public List<JobDto> browseApprovedActiveJobs(
            User currentUser,
            String query,
            String location,
            String jobType,
            String workMode,
            String skill
    ) {
        List<Job> jobs = jobRepository.findByStatusAndApprovalStatusOrderByCreatedAtDesc(
                JobStatus.ACTIVE,
                ApprovalStatus.APPROVED
        );

        Set<String> appliedJobIds = currentUser != null
                ? applicationRepository.findByStudentIdOrderByAppliedAtDesc(currentUser.getId())
                        .stream()
                        .map(app -> app.getJobId())
                        .collect(Collectors.toSet())
                : Collections.emptySet();

        String qLower = normalize(query);
        String locLower = normalize(location);
        String typeLower = normalize(jobType);
        String modeLower = normalize(workMode);
        String skillLower = normalize(skill);

        return jobs.stream()
                .filter(job -> matchesQuery(job, qLower))
                .filter(job -> locLower.isEmpty() || containsIgnoreCase(job.getLocation(), locLower))
                .filter(job -> typeLower.isEmpty() || equalsIgnoreCase(job.getJobType(), typeLower))
                .filter(job -> modeLower.isEmpty() || equalsIgnoreCase(job.getWorkMode(), modeLower))
                .filter(job -> skillLower.isEmpty() || matchesSkill(job, skillLower))
                .map(job -> JobDto.from(job, appliedJobIds.contains(job.getId())))
                .toList();
    }

    public JobDto getJobById(User currentUser, String jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job posting not found."));
        boolean applied = currentUser != null && applicationRepository.existsByJobIdAndStudentId(jobId, currentUser.getId());
        return JobDto.from(job, applied);
    }

    private boolean matchesQuery(Job job, String qLower) {
        if (qLower.isEmpty()) {
            return true;
        }
        return containsIgnoreCase(job.getTitle(), qLower)
                || containsIgnoreCase(job.getCompanyName(), qLower)
                || containsIgnoreCase(job.getDescription(), qLower)
                || (job.getSkills() != null && job.getSkills().stream().anyMatch(s -> containsIgnoreCase(s, qLower)));
    }

    private boolean matchesSkill(Job job, String skillLower) {
        return job.getSkills() != null
                && job.getSkills().stream().anyMatch(s -> containsIgnoreCase(s, skillLower));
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

    private boolean equalsIgnoreCase(String source, String targetLower) {
        return source != null && source.trim().toLowerCase(Locale.ROOT).equals(targetLower);
    }
}
