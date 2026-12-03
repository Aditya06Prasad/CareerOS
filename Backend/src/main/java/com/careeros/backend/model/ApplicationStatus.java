package com.careeros.backend.model;

/**
 * Pipeline stages for student job applications.
 */
public enum ApplicationStatus {
    APPLIED("Applied"),
    UNDER_REVIEW("Under Review"),
    SHORTLISTED("Shortlisted"),
    INTERVIEW("Interview"),
    REJECTED("Rejected");

    private final String displayLabel;

    ApplicationStatus(String displayLabel) {
        this.displayLabel = displayLabel;
    }

    public String getDisplayLabel() {
        return displayLabel;
    }
}
