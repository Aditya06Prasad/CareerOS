package com.careeros.backend.controller;

import com.careeros.backend.dto.AdminDtos;
import com.careeros.backend.dto.JobDto;
import com.careeros.backend.model.User;
import com.careeros.backend.service.AdminService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDtos.DashboardDto> getDashboard() {
        return ResponseEntity.ok(adminService.getDashboard());
    }

    @GetMapping("/users")
    public ResponseEntity<List<AdminDtos.AdminUserDto>> getUsers(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String status
    ) {
        return ResponseEntity.ok(adminService.getUsers(q, role, status));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<AdminDtos.AdminUserDto> updateUserStatus(
            @AuthenticationPrincipal User adminUser,
            @PathVariable String id,
            @Valid @RequestBody AdminDtos.UpdateUserStatusRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(
                adminService.updateUserStatus(adminUser, id, request, httpRequest.getRemoteAddr())
        );
    }

    @GetMapping("/recruiters")
    public ResponseEntity<List<AdminDtos.RecruiterVerificationDto>> getRecruiters(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String q
    ) {
        return ResponseEntity.ok(adminService.getRecruiters(status, q));
    }

    @PatchMapping("/recruiters/{id}/verification")
    public ResponseEntity<AdminDtos.RecruiterVerificationDto> updateRecruiterVerification(
            @AuthenticationPrincipal User adminUser,
            @PathVariable String id,
            @Valid @RequestBody AdminDtos.UpdateRecruiterVerificationRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(
                adminService.updateRecruiterVerification(adminUser, id, request, httpRequest.getRemoteAddr())
        );
    }

    @GetMapping("/jobs")
    public ResponseEntity<List<JobDto>> getJobs(
            @RequestParam(required = false) String approvalStatus,
            @RequestParam(required = false) String q
    ) {
        return ResponseEntity.ok(adminService.getAllJobs(approvalStatus, q));
    }

    @PatchMapping("/jobs/{id}/approval")
    public ResponseEntity<JobDto> updateJobApproval(
            @AuthenticationPrincipal User adminUser,
            @PathVariable String id,
            @Valid @RequestBody AdminDtos.UpdateJobApprovalRequest request,
            HttpServletRequest httpRequest
    ) {
        return ResponseEntity.ok(
                adminService.updateJobApproval(adminUser, id, request, httpRequest.getRemoteAddr())
        );
    }

    @DeleteMapping("/jobs/{id}")
    public ResponseEntity<Map<String, String>> removeJob(
            @AuthenticationPrincipal User adminUser,
            @PathVariable String id,
            HttpServletRequest httpRequest
    ) {
        adminService.removeJob(adminUser, id, httpRequest.getRemoteAddr());
        return ResponseEntity.ok(Map.of("message", "Job listing removed successfully."));
    }

    @GetMapping("/analytics")
    public ResponseEntity<AdminDtos.AnalyticsDto> getAnalytics() {
        return ResponseEntity.ok(adminService.getAnalytics());
    }

    @GetMapping("/security-events")
    public ResponseEntity<List<AdminDtos.SecurityEventDto>> getSecurityEvents(
            @RequestParam(required = false) String severity
    ) {
        return ResponseEntity.ok(adminService.getSecurityEvents(severity));
    }

    @PatchMapping("/security-events/{id}/acknowledge")
    public ResponseEntity<AdminDtos.SecurityEventDto> acknowledgeSecurityEvent(@PathVariable String id) {
        return ResponseEntity.ok(adminService.acknowledgeSecurityEvent(id));
    }
}
