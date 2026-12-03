package com.careeros.backend.util;

import com.careeros.backend.model.StudentProfile;

/**
 * Computes a deterministic 0-100 completion percentage for a student's profile.
 */
public final class ProfileCompletionUtil {

    private ProfileCompletionUtil() {
    }

    public static int calculate(StudentProfile profile, boolean hasResume) {
        if (profile == null) {
            return 0;
        }
        int score = 0;

        // Personal info (20 points)
        if (hasText(profile.getFullName()) && hasText(profile.getEmail())) score += 8;
        if (hasText(profile.getPhone())) score += 4;
        if (hasText(profile.getLocation())) score += 4;
        if (hasText(profile.getBio())) score += 4;

        // Education (20 points)
        if (hasText(profile.getCollege())) score += 6;
        if (hasText(profile.getDegree()) && hasText(profile.getBranch())) score += 6;
        if (hasText(profile.getGraduationYear())) score += 4;
        if (hasText(profile.getCgpa())) score += 4;

        // Technical skills (20 points)
        if (profile.getTechnicalSkills() != null && !profile.getTechnicalSkills().isEmpty()) {
            score += profile.getTechnicalSkills().size() >= 3 ? 20 : 12;
        }

        // Projects (15 points)
        if (profile.getProjects() != null && !profile.getProjects().isEmpty()) {
            score += 15;
        }

        // Certifications or Experience (10 points)
        boolean hasCert = profile.getCertifications() != null && !profile.getCertifications().isEmpty();
        boolean hasExp = profile.getExperiences() != null && !profile.getExperiences().isEmpty();
        if (hasCert || hasExp) {
            score += 10;
        }

        // Uploaded PDF Resume (15 points)
        if (hasResume) {
            score += 15;
        }

        return Math.min(100, score);
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
