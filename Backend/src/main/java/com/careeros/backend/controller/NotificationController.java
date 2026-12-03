package com.careeros.backend.controller;

import com.careeros.backend.dto.NotificationDto;
import com.careeros.backend.model.User;
import com.careeros.backend.service.NotificationService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<List<NotificationDto>> list(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(notificationService.getForUser(user));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<NotificationDto> toggleRead(
            @AuthenticationPrincipal User user,
            @PathVariable String id
    ) {
        return ResponseEntity.ok(notificationService.toggleRead(user, id));
    }

    @PatchMapping("/read-all")
    public ResponseEntity<List<NotificationDto>> markAllRead(@AuthenticationPrincipal User user) {
        return ResponseEntity.ok(notificationService.markAllRead(user));
    }
}
