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
 * Recruiter and company profile stored in the MongoDB {@code recruiter_profiles} collection.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "recruiter_profiles")
public class RecruiterProfile {

    @Id
    private String id;

    @Indexed(unique = true)
    private String userId;

    private String companyName;
    private String description;
    private String website;
    private String industry;
    private String headquarters;
    private String companySize;
    private String foundedYear;

    private String contactName;
    private String contactTitle;
    private String contactEmail;
    private String contactPhone;

    private String registrationNumber; // CIN / GST / Verification ID

    @Builder.Default
    private List<String> hiringFocus = new ArrayList<>();

    @Builder.Default
    private VerificationStatus verificationStatus = VerificationStatus.PENDING;

    private String verificationRemarks;
    private Instant verifiedAt;
    private Instant createdAt;
    private Instant updatedAt;
}
