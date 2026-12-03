package com.careeros.backend.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

/**
 * Student job application stored in the MongoDB {@code applications} collection.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "applications")
@CompoundIndex(name = "job_student_unique", def = "{'jobId': 1, 'studentId': 1}", unique = true)
public class Application {

    @Id
    private String id;

    @Indexed
    private String jobId;

    @Indexed
    private String studentId;

    @Indexed
    private String recruiterId;

    private String jobTitle;
    private String companyName;
    private String studentName;
    private String studentEmail;

    private String resumeId;
    private String resumeFileName;
    private String coverNote;

    @Builder.Default
    private ApplicationStatus status = ApplicationStatus.APPLIED;

    private String recruiterNotes;
    private String interviewDate;

    private Instant appliedAt;
    private Instant updatedAt;
}
