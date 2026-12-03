/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { studentService } from '../services/studentService';
import { jobService } from '../services/jobService';
import { recruiterService } from '../services/recruiterService';
import { adminService } from '../services/adminService';
import { INITIAL_ASSESSMENT_HISTORY } from '../data/studentData';
import { INITIAL_NOTIFICATIONS } from '../data/notificationsData';
import { readStorage, writeStorage } from '../utils/storage';

const STORAGE_KEYS = {
  studentProfile: 'student_profile',
  roadmapTasks: 'roadmap_tasks',
  resumeData: 'resume_data',
  assessmentHistory: 'assessment_history',
  jobs: 'jobs_list',
  bookmarkedJobIds: 'bookmarked_jobs',
  studentApplications: 'student_applications',
  companyProfile: 'company_profile',
  recruiterApplications: 'recruiter_applications',
  interviews: 'recruiter_interviews',
  adminUsers: 'admin_users',
  verifications: 'admin_verifications',
  securityEvents: 'admin_security_events',
  notifications: 'notifications_map',
  preferences: 'user_preferences',
};

const DEFAULT_PREFERENCES = {
  emailAlerts: true,
  jobMatches: true,
  assessmentReminders: true,
  recruiterMessages: true,
  publicProfile: true,
  showCgpaToRecruiters: true,
};

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [studentProfile, setStudentProfile] = useState(() =>
    readStorage(STORAGE_KEYS.studentProfile, studentService.getInitialProfile())
  );
  const [roadmapTasks, setRoadmapTasks] = useState(() =>
    readStorage(STORAGE_KEYS.roadmapTasks, studentService.getInitialRoadmap())
  );
  const [resumeData, setResumeData] = useState(() =>
    readStorage(STORAGE_KEYS.resumeData, studentService.getInitialResume())
  );
  const [assessmentHistory, setAssessmentHistory] = useState(() =>
    readStorage(STORAGE_KEYS.assessmentHistory, INITIAL_ASSESSMENT_HISTORY)
  );
  const [jobs, setJobs] = useState(() =>
    readStorage(STORAGE_KEYS.jobs, jobService.getInitialJobs())
  );
  const [bookmarkedJobIds, setBookmarkedJobIds] = useState(() =>
    readStorage(STORAGE_KEYS.bookmarkedJobIds, ['job-1', 'job-5'])
  );
  const [studentApplications, setStudentApplications] = useState(() =>
    readStorage(
      STORAGE_KEYS.studentApplications,
      jobService.getInitialStudentApplications()
    )
  );
  const [companyProfile, setCompanyProfile] = useState(() =>
    readStorage(STORAGE_KEYS.companyProfile, recruiterService.getInitialCompanyProfile())
  );
  const [candidates] = useState(() => recruiterService.getInitialCandidates());
  const [recruiterApplications, setRecruiterApplications] = useState(() =>
    readStorage(
      STORAGE_KEYS.recruiterApplications,
      recruiterService.getInitialApplications()
    )
  );
  const [interviews, setInterviews] = useState(() =>
    readStorage(STORAGE_KEYS.interviews, recruiterService.getInitialInterviews())
  );
  const [adminUsers, setAdminUsers] = useState(() =>
    readStorage(STORAGE_KEYS.adminUsers, adminService.getInitialUsers())
  );
  const [verifications, setVerifications] = useState(() =>
    readStorage(STORAGE_KEYS.verifications, adminService.getInitialVerifications())
  );
  const [securityEvents, setSecurityEvents] = useState(() =>
    readStorage(STORAGE_KEYS.securityEvents, adminService.getInitialSecurityEvents())
  );
  const [notifications, setNotifications] = useState(() =>
    readStorage(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );
  const [preferences, setPreferences] = useState(() =>
    readStorage(STORAGE_KEYS.preferences, DEFAULT_PREFERENCES)
  );

  // Persist domain updates cleanly to localStorage
  useEffect(() => writeStorage(STORAGE_KEYS.studentProfile, studentProfile), [studentProfile]);
  useEffect(() => writeStorage(STORAGE_KEYS.roadmapTasks, roadmapTasks), [roadmapTasks]);
  useEffect(() => writeStorage(STORAGE_KEYS.resumeData, resumeData), [resumeData]);
  useEffect(() => writeStorage(STORAGE_KEYS.assessmentHistory, assessmentHistory), [assessmentHistory]);
  useEffect(() => writeStorage(STORAGE_KEYS.jobs, jobs), [jobs]);
  useEffect(() => writeStorage(STORAGE_KEYS.bookmarkedJobIds, bookmarkedJobIds), [bookmarkedJobIds]);
  useEffect(() => writeStorage(STORAGE_KEYS.studentApplications, studentApplications), [studentApplications]);
  useEffect(() => writeStorage(STORAGE_KEYS.companyProfile, companyProfile), [companyProfile]);
  useEffect(() => writeStorage(STORAGE_KEYS.recruiterApplications, recruiterApplications), [recruiterApplications]);
  useEffect(() => writeStorage(STORAGE_KEYS.interviews, interviews), [interviews]);
  useEffect(() => writeStorage(STORAGE_KEYS.adminUsers, adminUsers), [adminUsers]);
  useEffect(() => writeStorage(STORAGE_KEYS.verifications, verifications), [verifications]);
  useEffect(() => writeStorage(STORAGE_KEYS.securityEvents, securityEvents), [securityEvents]);
  useEffect(() => writeStorage(STORAGE_KEYS.notifications, notifications), [notifications]);
  useEffect(() => writeStorage(STORAGE_KEYS.preferences, preferences), [preferences]);

  // Student interactions
  const updateStudentProfile = useCallback((updated) => {
    setStudentProfile((prev) => ({ ...prev, ...updated }));
  }, []);

  const toggleRoadmapTask = useCallback((taskId) => {
    setRoadmapTasks((prev) =>
      prev.map((task) =>
        task.id === taskId ? { ...task, completed: !task.completed } : task
      )
    );
  }, []);

  const addRoadmapTask = useCallback((newTask) => {
    setRoadmapTasks((prev) => [
      ...prev,
      {
        id: `task-${Date.now()}`,
        completed: false,
        ...newTask,
      },
    ]);
  }, []);

  const toggleJobBookmark = useCallback((jobId) => {
    setBookmarkedJobIds((prev) =>
      prev.includes(jobId) ? prev.filter((id) => id !== jobId) : [...prev, jobId]
    );
  }, []);

  const applyToJob = useCallback((jobId) => {
    setStudentApplications((prev) => {
      if (prev.some((a) => a.jobId === jobId)) return prev;
      return [
        {
          id: `app-stu-${Date.now()}`,
          jobId,
          appliedDate: new Date().toISOString().slice(0, 10),
          status: 'Applied',
          nextStep: 'Application submitted via CareerOS',
        },
        ...prev,
      ];
    });
    setJobs((prev) =>
      prev.map((j) =>
        j.id === jobId ? { ...j, applicantsCount: (j.applicantsCount || 0) + 1 } : j
      )
    );
  }, []);

  const recordAssessmentResult = useCallback((result) => {
    setAssessmentHistory((prev) => [result, ...prev]);
  }, []);

  // Recruiter interactions
  const createJob = useCallback((jobInput) => {
    const companyInitials = (jobInput.company || 'CO')
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('');
    const newJob = {
      id: `job-${Date.now()}`,
      companyInitials,
      brandColor: '#2563EB',
      matchPercentage: 80,
      postedDate: new Date().toISOString().slice(0, 10),
      status: 'Active',
      approvalStatus: 'Approved',
      applicantsCount: 0,
      ...jobInput,
    };
    setJobs((prev) => [newJob, ...prev]);
    return newJob;
  }, []);

  const updateJob = useCallback((jobId, patch) => {
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, ...patch } : j)));
  }, []);

  const deleteJob = useCallback((jobId) => {
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
  }, []);

  const updateRecruiterApplicationStatus = useCallback((appId, status) => {
    setRecruiterApplications((prev) =>
      prev.map((app) => (app.id === appId ? { ...app, status } : app))
    );
  }, []);

  const scheduleInterview = useCallback((interviewInput) => {
    const newInterview = {
      id: `int-${Date.now()}`,
      status: 'Scheduled',
      ...interviewInput,
    };
    setInterviews((prev) => [newInterview, ...prev]);
    return newInterview;
  }, []);

  const updateInterviewStatus = useCallback((interviewId, status) => {
    setInterviews((prev) =>
      prev.map((item) => (item.id === interviewId ? { ...item, status } : item))
    );
  }, []);

  // Admin interactions
  const updateUserStatus = useCallback((userId, status) => {
    setAdminUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status } : u))
    );
  }, []);

  const updateVerificationStatus = useCallback((verId, status) => {
    setVerifications((prev) =>
      prev.map((v) => (v.id === verId ? { ...v, status } : v))
    );
  }, []);

  const updateJobApproval = useCallback((jobId, approvalStatus) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === jobId ? { ...j, approvalStatus } : j))
    );
  }, []);

  const acknowledgeSecurityEvent = useCallback((eventId) => {
    setSecurityEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId ? { ...ev, status: 'Reviewed' } : ev
      )
    );
  }, []);

  // Notifications
  const toggleNotificationRead = useCallback((roleKey, notifId) => {
    setNotifications((prev) => ({
      ...prev,
      [roleKey]: (prev[roleKey] || []).map((n) =>
        n.id === notifId ? { ...n, read: !n.read } : n
      ),
    }));
  }, []);

  const markAllNotificationsRead = useCallback((roleKey) => {
    setNotifications((prev) => ({
      ...prev,
      [roleKey]: (prev[roleKey] || []).map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const updatePreferences = useCallback((patch) => {
    setPreferences((prev) => ({ ...prev, ...patch }));
  }, []);

  return (
    <AppDataContext.Provider
      value={{
        studentProfile,
        updateStudentProfile,
        roadmapTasks,
        toggleRoadmapTask,
        addRoadmapTask,
        resumeData,
        setResumeData,
        assessmentHistory,
        recordAssessmentResult,
        jobs,
        bookmarkedJobIds,
        toggleJobBookmark,
        studentApplications,
        applyToJob,
        companyProfile,
        setCompanyProfile,
        candidates,
        recruiterApplications,
        updateRecruiterApplicationStatus,
        interviews,
        scheduleInterview,
        updateInterviewStatus,
        createJob,
        updateJob,
        deleteJob,
        adminUsers,
        updateUserStatus,
        verifications,
        updateVerificationStatus,
        updateJobApproval,
        securityEvents,
        acknowledgeSecurityEvent,
        notifications,
        toggleNotificationRead,
        markAllNotificationsRead,
        preferences,
        updatePreferences,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) {
    throw new Error('useAppData must be used within AppDataProvider');
  }
  return ctx;
}
