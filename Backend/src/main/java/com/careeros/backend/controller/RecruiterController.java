package com.careeros.backend.controller;

import com.careeros.backend.dto.ApplicationDto;
import com.careeros.backend.dto.JobDto;
import com.careeros.backend.dto.RecruiterDtos;
import com.careeros.backend.model.User;
import com.careeros.backend.service.RecruiterService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recruiter")
public class RecruiterController {

    private final RecruiterService recruiterService;

    public RecruiterController(RecruiterService recruiterService) {
        this.recruiterService = recruiterService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<RecruiterDtos.DashboardDto> getDashboard(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(recruiterService.getDashboard(user));
    }

    @GetMapping("/profile")
    public ResponseEntity<RecruiterDtos.ProfileDto> getProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(recruiterService.getProfile(user));
    }

    @PutMapping("/profile")
    public ResponseEntity<RecruiterDtos.ProfileDto> updateProfile(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody RecruiterDtos.ProfileRequest request
    ) {
        return ResponseEntity.ok(recruiterService.updateProfile(user, request));
    }

    @GetMapping("/jobs")
    public ResponseEntity<List<JobDto>> getJobs(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(recruiterService.getMyJobs(user));
    }

    @PostMapping("/jobs")
    public ResponseEntity<JobDto> createJob(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody RecruiterDtos.JobRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(recruiterService.createJob(user, request));
    }

    @PutMapping("/jobs/{id}")
    public ResponseEntity<JobDto> updateJob(
            @AuthenticationPrincipal User user,
            @PathVariable String id,
            @Valid @RequestBody RecruiterDtos.JobRequest request
    ) {
        return ResponseEntity.ok(recruiterService.updateJob(user, id, request));
    }

    @DeleteMapping("/jobs/{id}")
    public ResponseEntity<Map<String, String>> deleteJob(
            @AuthenticationPrincipal User user,
            @PathVariable String id
    ) {
        recruiterService.deleteJob(user, id);
        return ResponseEntity.ok(Map.of("message", "Job posting deleted successfully."));
    }

    @GetMapping("/candidates")
    public ResponseEntity<List<RecruiterDtos.CandidateDto>> getCandidates(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String skill,
            @RequestParam(required = false) String experience
    ) {
        return ResponseEntity.ok(recruiterService.getCandidates(user, q, skill, experience));
    }

    @GetMapping("/candidates/{studentId}/resume")
    public ResponseEntity<Resource> downloadCandidateResume(
            @AuthenticationPrincipal User user,
            @PathVariable String studentId
    ) {
        RecruiterService.CandidateResumePayload payload = recruiterService.loadCandidateResume(user, studentId);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + payload.resume().getFileName() + "\""
                )
                .body(payload.resource());
    }

    @GetMapping("/applications")
    public ResponseEntity<List<ApplicationDto>> getApplications(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String jobId,
            @RequestParam(required = false) String status
    ) {
        return ResponseEntity.ok(recruiterService.getApplications(user, jobId, status));
    }

    @PatchMapping("/applications/{id}/status")
    public ResponseEntity<ApplicationDto> updateApplicationStatus(
            @AuthenticationPrincipal User user,
            @PathVariable String id,
            @Valid @RequestBody RecruiterDtos.UpdateApplicationStatusRequest request
    ) {
        return ResponseEntity.ok(recruiterService.updateApplicationStatus(user, id, request));
    }

    @GetMapping("/analytics")
    public ResponseEntity<RecruiterDtos.AnalyticsDto> getAnalytics(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(recruiterService.getAnalytics(user));
    }
}
