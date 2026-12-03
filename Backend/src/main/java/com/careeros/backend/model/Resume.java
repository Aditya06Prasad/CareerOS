package com.careeros.backend.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

/**
 * Uploaded student resume metadata stored in the MongoDB {@code resumes} collection.
 * Includes explicit placeholder fields for future AI/ML resume analysis integration.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "resumes")
public class Resume {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private String fileName;
    private String storedFileName;
    private String contentType;
    private long fileSize;

    private Instant uploadedAt;
    private Instant updatedAt;

    // Integration fields for AI/ML teammate's Resume Analysis service
    @Builder.Default
    private String aiAnalysisStatus = "NOT_CONNECTED";

    @Builder.Default
    private String aiIntegrationNote = "AI/ML resume parsing service is not yet connected.";

    @Builder.Default
    private List<String> extractedSkills = new ArrayList<>();

    private String aiSummary;
}
