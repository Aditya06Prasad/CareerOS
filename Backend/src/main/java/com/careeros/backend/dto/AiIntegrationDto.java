package com.careeros.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Integration contract DTOs for the AI/ML teammate's modules
 * (Skill-Gap Analysis, Learning Roadmap, and AI Career Assistant).
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiIntegrationDto {
    private boolean connected;
    private String integrationPoint;
    private String status;
    private String message;
    private String targetRole;
    private List<String> currentSkills;
    private List<PlaceholderItem> items;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PlaceholderItem {
        private String title;
        private String detail;
        private String tag;
    }
}
