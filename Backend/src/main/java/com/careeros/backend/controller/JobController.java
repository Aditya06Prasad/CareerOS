package com.careeros.backend.controller;

import com.careeros.backend.dto.JobDto;
import com.careeros.backend.model.User;
import com.careeros.backend.service.JobService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @GetMapping
    public ResponseEntity<List<JobDto>> listJobs(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String jobType,
            @RequestParam(required = false) String workMode,
            @RequestParam(required = false) String skill
    ) {
        return ResponseEntity.ok(
                jobService.browseApprovedActiveJobs(user, q, location, jobType, workMode, skill)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobDto> getJob(
            @AuthenticationPrincipal User user,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(jobService.getJobById(user, id));
    }
}
