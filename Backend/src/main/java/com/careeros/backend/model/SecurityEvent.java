package com.careeros.backend.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

/**
 * Security and audit event log stored in {@code security_events}.
 * Designed as a clean integration point for the Cybersecurity module.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "security_events")
public class SecurityEvent {

    @Id
    private String id;

    private String eventType;

    private String severity; // Info, Low, Medium, High, Critical

    private String actorEmail;

    private String ipAddress;

    private String description;

    @Builder.Default
    private String status = "Audit Logged"; // Audit Logged, Reviewed

    private Instant createdAt;
}
