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
 * Job posting stored in the MongoDB {@code jobs} collection.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "jobs")
public class Job {

    @Id
    private String id;

    @Indexed
    private String recruiterId;

    private String companyName;
    private String companyInitials;

    private String title;
    private String description;
    private String requirements;

    @Builder.Default
    private List<String> skills = new ArrayList<>();

    private String location;
    private String workMode;      // On-site, Hybrid, Remote
    private String jobType;       // Full-Time, Internship, Part-Time, Contract
    private String experienceLevel;

    private Double salaryMin;
    private Double salaryMax;
    private String salaryUnit;    // LPA, Month

    private Integer openings;
    private String deadline;      // YYYY-MM-DD

    @Builder.Default
    private JobStatus status = JobStatus.ACTIVE;

    @Builder.Default
    private ApprovalStatus approvalStatus = ApprovalStatus.APPROVED;

    private String moderationReason;

    private int applicantsCount;

    private Instant createdAt;
    private Instant updatedAt;
}
