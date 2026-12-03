package com.careeros.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

public final class AiAssistantDtos {

    private AiAssistantDtos() {
    }

    @Data
    public static class ChatRequest {
        @NotBlank(message = "Message cannot be empty.")
        private String message;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ChatResponse {
        private boolean connected;
        private String integrationEndpoint;
        private String status;
        private String reply;
        private Instant timestamp;
    }
}
