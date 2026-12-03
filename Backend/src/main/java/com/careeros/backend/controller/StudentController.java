package com.careeros.backend.controller;

import com.careeros.backend.dto.AiAssistantDtos;
import com.careeros.backend.dto.AiIntegrationDto;
import com.careeros.backend.dto.ApplicationDto;
import com.careeros.backend.dto.ApplyJobRequest;
import com.careeros.backend.dto.ResumeDto;
import com.careeros.backend.dto.StudentDashboardDto;
import com.careeros.backend.dto.StudentProfileDto;
import com.careeros.backend.dto.StudentProfileRequest;
import com.careeros.backend.model.User;
import com.careeros.backend.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/student")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<StudentDashboardDto> getDashboard(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(studentService.getDashboard(user));
    }

    @GetMapping("/profile")
    public ResponseEntity<StudentProfileDto> getProfile(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(studentService.getProfile(user));
    }

    @PutMapping("/profile")
    public ResponseEntity<StudentProfileDto> updateProfile(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody StudentProfileRequest request
    ) {
        return ResponseEntity.ok(studentService.updateProfile(user, request));
    }

    @GetMapping("/resume")
    public ResponseEntity<?> getResume(@AuthenticationPrincipal User user) {
        return studentService.getResume(user)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.ok(Map.of("uploaded", false)));
    }

    @PostMapping(value = "/resume", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ResumeDto> uploadResume(
            @AuthenticationPrincipal User user,
            @RequestParam("file") MultipartFile file
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(studentService.uploadOrReplaceResume(user, file));
    }

    @GetMapping("/resume/download")
    public ResponseEntity<Resource> downloadResume(@AuthenticationPrincipal User user) {
        StudentService.ResumeFilePayload payload = studentService.loadResumeFile(user);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        "inline; filename=\"" + payload.resume().getFileName() + "\""
                )
                .body(payload.resource());
    }

    @DeleteMapping("/resume")
    public ResponseEntity<Map<String, String>> deleteResume(@AuthenticationPrincipal User user) {
        studentService.deleteResume(user);
        return ResponseEntity.ok(Map.of("message", "Resume deleted successfully."));
    }

    @GetMapping("/applications")
    public ResponseEntity<List<ApplicationDto>> getApplications(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(studentService.getApplications(user));
    }

    @PostMapping("/applications")
    public ResponseEntity<ApplicationDto> applyToJob(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody ApplyJobRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(studentService.applyToJob(user, request));
    }

    // AI/ML Integration Endpoints (clean handoff placeholders)
    @GetMapping("/ai/skill-gap")
    public ResponseEntity<AiIntegrationDto> getSkillGapIntegration(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(studentService.getSkillGapPlaceholder(user));
    }

    @GetMapping("/ai/roadmap")
    public ResponseEntity<AiIntegrationDto> getRoadmapIntegration(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(studentService.getLearningRoadmapPlaceholder(user));
    }

    @PostMapping("/ai/assistant")
    public ResponseEntity<AiAssistantDtos.ChatResponse> queryAssistant(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody AiAssistantDtos.ChatRequest request
    ) {
        return ResponseEntity.ok(studentService.queryAiAssistantPlaceholder(user, request));
    }
}
