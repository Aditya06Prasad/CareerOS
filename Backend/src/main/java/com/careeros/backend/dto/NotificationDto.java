package com.careeros.backend.dto;

import com.careeros.backend.model.Notification;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationDto {
    private String id;
    private String category;
    private String title;
    private String message;
    private String actionPath;
    private boolean read;
    private Instant createdAt;

    public static NotificationDto from(Notification n) {
        return NotificationDto.builder()
                .id(n.getId())
                .category(n.getCategory())
                .title(n.getTitle())
                .message(n.getMessage())
                .actionPath(n.getActionPath())
                .read(n.isRead())
                .createdAt(n.getCreatedAt())
                .build();
    }
}
