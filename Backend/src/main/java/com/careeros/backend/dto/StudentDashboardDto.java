package com.careeros.backend.dto;

import com.careeros.backend.model.StudentProfile;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class StudentDashboardDto {
    private int profileCompletion;
    private boolean hasResume;
    private String resumeFileName;
    private long totalApplications;
    private long shortlistedOrInterviewCount;
    private long activeJobsCount;
    private Map<String, Long> applicationStatusCounts;
    private List<JobDto> recommendedJobs;
    private List<StudentProfile.SkillEntry> skillsOverview;
    private List<ActivityItem> upcomingActivities;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ActivityItem {
        private String id;
        private String title;
        private String subtitle;
        private String dateLabel;
        private String type;
    }
}
