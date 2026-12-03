export const INITIAL_STUDENT_PROFILE = {
  id: 'stu-101',
  fullName: 'Aditya Prasad',
  email: 'aditya.prasad@careeros.demo',
  phone: '+91 98765 43210',
  location: 'Bengaluru, Karnataka',
  college: 'National Institute of Technology, Raipur',
  degree: 'B.Tech',
  branch: 'Computer Science & Engineering',
  graduationYear: '2026',
  cgpa: '8.64',
  targetRole: 'Full Stack Developer',
  bio: 'Final-year Computer Science undergraduate focused on scalable Java/Spring Boot backends, modern React interfaces, and distributed systems.',
  technicalSkills: [
    { name: 'React', level: 80, category: 'Frontend' },
    { name: 'JavaScript', level: 82, category: 'Frontend' },
    { name: 'Tailwind CSS', level: 85, category: 'Frontend' },
    { name: 'Java', level: 60, category: 'Backend' },
    { name: 'Spring Boot', level: 55, category: 'Backend' },
    { name: 'SQL', level: 75, category: 'Database' },
    { name: 'MongoDB', level: 70, category: 'Database' },
    { name: 'DSA', level: 40, category: 'Core CS' },
    { name: 'Git & GitHub', level: 84, category: 'Tools' },
    { name: 'Docker', level: 45, category: 'DevOps' },
  ],
  softSkills: [
    'Technical Communication',
    'Agile Collaboration',
    'Problem Decomposition',
    'Stakeholder Presentations',
    'Time Management',
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'CareerOS Placement Portal',
      stack: ['React', 'Tailwind CSS', 'Spring Boot', 'MongoDB'],
      summary:
        'Full-stack career readiness and campus placement workspace with role-based dashboards and skill gap visualizers.',
      link: 'https://github.com/aditya-prasad/careeros',
      year: '2026',
    },
    {
      id: 'proj-2',
      title: 'FinPulse Real-Time Expense Tracker',
      stack: ['React', 'Node.js', 'PostgreSQL', 'Chart.js'],
      summary:
        'Multi-category personal finance tracker featuring recurring bill alerts, CSV exports, and monthly budget forecasts.',
      link: 'https://github.com/aditya-prasad/finpulse',
      year: '2025',
    },
    {
      id: 'proj-3',
      title: 'Distributed Task Queue Engine',
      stack: ['Java', 'Redis', 'Docker'],
      summary:
        'Fault-tolerant worker queue implementing exponential backoff retries and dead-letter monitoring.',
      link: 'https://github.com/aditya-prasad/task-queue',
      year: '2025',
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      date: 'Jan 2026',
      credentialId: 'AWS-CCP-94821',
    },
    {
      id: 'cert-2',
      name: 'Meta Front-End Developer Certificate',
      issuer: 'Coursera / Meta',
      date: 'Sep 2025',
      credentialId: 'META-FE-31094',
    },
    {
      id: 'cert-3',
      name: 'Oracle Certified Foundations Associate — Java',
      issuer: 'Oracle University',
      date: 'May 2025',
      credentialId: 'OCFA-J21-5832',
    },
  ],
  githubUrl: 'https://github.com/aditya-prasad',
  linkedinUrl: 'https://linkedin.com/in/aditya-prasad',
  portfolioUrl: 'https://adityaprasad.dev',
  careerInterests: [
    'Full Stack Engineering',
    'Backend Architecture',
    'Developer Tools',
    'Cloud-Native SaaS',
  ],
};

export const READINESS_ANALYTICS = {
  overallScore: 74,
  monthlyDelta: 6,
  metrics: [
    { key: 'technical', label: 'Technical Skills', score: 76, target: 85, color: '#2563EB' },
    { key: 'communication', label: 'Communication', score: 82, target: 85, color: '#16A34A' },
    { key: 'problemSolving', label: 'Problem Solving & DSA', score: 58, target: 80, color: '#7C3AED' },
    { key: 'resumeQuality', label: 'Resume Quality', score: 78, target: 85, color: '#2563EB' },
    { key: 'assessments', label: 'Assessment Performance', score: 75, target: 85, color: '#D97706' },
  ],
  trendData: [
    { month: 'Jul', readiness: 52, assessments: 48, skills: 55 },
    { month: 'Aug', readiness: 57, assessments: 55, skills: 60 },
    { month: 'Sep', readiness: 62, assessments: 61, skills: 64 },
    { month: 'Oct', readiness: 66, assessments: 68, skills: 67 },
    { month: 'Nov', readiness: 70, assessments: 72, skills: 72 },
    { month: 'Dec', readiness: 74, assessments: 75, skills: 76 },
  ],
};

export const SKILL_GAP_ROLES = {
  'Full Stack Developer': {
    description:
      'End-to-end product engineering across modern React interfaces, Java/Spring Boot APIs, relational/NoSQL databases, and algorithmic problem solving.',
    skills: [
      { skill: 'React', current: 80, required: 90, priority: 'Medium', resource: 'Advanced React Patterns & State' },
      { skill: 'Java', current: 60, required: 85, priority: 'High', resource: 'Java Concurrency & Collections Mastery' },
      { skill: 'SQL', current: 75, required: 80, priority: 'Low', resource: 'PostgreSQL Query Optimization' },
      { skill: 'DSA', current: 40, required: 85, priority: 'Critical', resource: 'Graphs, DP & Trees Interview Bootcamp' },
      { skill: 'Spring Boot', current: 55, required: 80, priority: 'High', resource: 'Production Spring Security & JWT' },
      { skill: 'Docker', current: 45, required: 70, priority: 'Medium', resource: 'Containers & Compose for Devs' },
    ],
  },
  'Java Developer': {
    description:
      'Enterprise backend services with core Java 21, Spring Boot, microservices resilience, SQL tuning, and system design.',
    skills: [
      { skill: 'Java', current: 60, required: 92, priority: 'Critical', resource: 'Effective Java & JVM Internals' },
      { skill: 'Spring Boot', current: 55, required: 88, priority: 'Critical', resource: 'Spring Boot Microservices Path' },
      { skill: 'SQL', current: 75, required: 85, priority: 'Medium', resource: 'Indexing & Transaction Isolation' },
      { skill: 'DSA', current: 40, required: 80, priority: 'Critical', resource: 'NeetCode 150 in Java' },
      { skill: 'Docker', current: 45, required: 75, priority: 'High', resource: 'CI/CD with Docker & GitHub Actions' },
    ],
  },
  'Frontend Developer': {
    description:
      'Accessible, high-performance web applications using React, TypeScript/JS, modern CSS, state management, and web vitals optimization.',
    skills: [
      { skill: 'React', current: 80, required: 92, priority: 'Medium', resource: 'React 19 Concurrent & Performance' },
      { skill: 'JavaScript', current: 82, required: 90, priority: 'Low', resource: 'Async Patterns & Browser Event Loop' },
      { skill: 'Tailwind CSS', current: 85, required: 85, priority: 'Low', resource: 'Design Systems & Accessibility' },
      { skill: 'DSA', current: 40, required: 70, priority: 'High', resource: 'Frontend Coding & DOM Algorithms' },
      { skill: 'Git & GitHub', current: 84, required: 85, priority: 'Low', resource: 'Rebasing & Release Workflows' },
    ],
  },
  'Data Analyst': {
    description:
      'Analytical storytelling, complex SQL aggregations, statistical validation, data cleaning, and executive dashboards.',
    skills: [
      { skill: 'SQL', current: 75, required: 92, priority: 'High', resource: 'Window Functions & CTEs' },
      { skill: 'MongoDB', current: 70, required: 75, priority: 'Low', resource: 'Aggregation Pipelines' },
      { skill: 'DSA', current: 40, required: 65, priority: 'Medium', resource: 'Python/Java Data Processing' },
      { skill: 'JavaScript', current: 82, required: 70, priority: 'Low', resource: 'Interactive Data Visualization' },
    ],
  },
};

export const INITIAL_ROADMAP_TASKS = [
  {
    id: 'task-1',
    week: 'Week 1',
    title: 'Complete React fundamentals & custom hooks',
    category: 'Frontend',
    estimatedTime: '4 hrs',
    priority: 'Medium',
    completed: true,
    resourceTitle: 'React Official Docs — Reusing Logic with Custom Hooks',
    resourceUrl: 'https://react.dev/learn/reusing-logic-with-custom-hooks',
  },
  {
    id: 'task-2',
    week: 'Week 1',
    title: 'Revise SQL joins, CTEs, and window functions',
    category: 'Database',
    estimatedTime: '3 hrs',
    priority: 'Medium',
    completed: true,
    resourceTitle: 'SQLBolt & Mode SQL Analytics Tutorial',
    resourceUrl: 'https://sqlbolt.com/',
  },
  {
    id: 'task-3',
    week: 'Week 2',
    title: 'Practice Java Collections Framework & Streams API',
    category: 'Backend',
    estimatedTime: '5 hrs',
    priority: 'High',
    completed: false,
    resourceTitle: 'Oracle Dev.java — Collections & Streams Guide',
    resourceUrl: 'https://dev.java/learn/',
  },
  {
    id: 'task-4',
    week: 'Week 2',
    title: 'Solve 20 medium DSA problems (Trees, Graphs, Sliding Window)',
    category: 'DSA',
    estimatedTime: '8 hrs',
    priority: 'Critical',
    completed: false,
    resourceTitle: 'NeetCode Roadmap — Core Patterns',
    resourceUrl: 'https://neetcode.io/roadmap',
  },
  {
    id: 'task-5',
    week: 'Week 3',
    title: 'Build & containerize a Spring Boot + React full-stack project',
    category: 'Full Stack',
    estimatedTime: '10 hrs',
    priority: 'High',
    completed: false,
    resourceTitle: 'Spring Guides — Building RESTful Web Services',
    resourceUrl: 'https://spring.io/guides',
  },
  {
    id: 'task-6',
    week: 'Week 4',
    title: 'Prepare top 30 technical & behavioral interview questions',
    category: 'Interview Prep',
    estimatedTime: '4 hrs',
    priority: 'High',
    completed: false,
    resourceTitle: 'Tech Interview Handbook — STAR & System Design Prep',
    resourceUrl: 'https://www.techinterviewhandbook.org/',
  },
];

export const INITIAL_RESUME_DATA = {
  fileName: 'Aditya_Prasad_CSE_2026_Resume.pdf',
  fileSize: '284 KB',
  fileType: 'application/pdf',
  uploadedAt: '2026-11-28',
  score: 78,
  atsCompatibility: 84,
  formattingScore: 86,
  impactScore: 71,
  keywordsMatched: ['React', 'Java', 'Spring Boot', 'MongoDB', 'SQL', 'REST APIs', 'Git', 'AWS'],
  missingKeywords: ['Microservices', 'Unit Testing (JUnit)', 'CI/CD', 'System Design', 'Docker Compose'],
  strengths: [
    'Clean single-column ATS-friendly layout with clear section hierarchy.',
    'Strong project portfolio showcasing full-stack React and Java/MongoDB builds.',
    'Verified cloud & Java certifications included with credential IDs.',
  ],
  formattingFeedback: [
    'Keep resume strictly to 1 page for 0–2 year software engineering roles.',
    'Use consistent action verbs at the start of every bullet point.',
    'Move Technical Skills directly under Education for faster recruiter scanning.',
  ],
  improvements: [
    'Add quantifiable impact metrics to project bullets (e.g., latency reduced by 35%, 95+ Lighthouse score).',
    'Mention JUnit / Jest automated test coverage across your capstone projects.',
    'Include a brief 2-line career summary tailored toward Full Stack / Backend roles.',
  ],
};

export const ASSESSMENTS_LIST = [
  {
    id: 'assess-dsa',
    title: 'Data Structures & Algorithms — Core Patterns',
    topic: 'DSA',
    difficulty: 'Intermediate',
    durationMinutes: 10,
    questionCount: 5,
    description: 'Assess time complexity analysis, hash maps, trees, graphs, and dynamic programming intuition.',
    questions: [
      {
        id: 'q1',
        topic: 'Complexity',
        prompt: 'What is the average time complexity of searching for an element in a balanced Binary Search Tree (e.g., AVL or Red-Black Tree)?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        correctIndex: 1,
        explanation: 'Balanced BSTs maintain height O(log n), so search operations descend at most O(log n) levels.',
      },
      {
        id: 'q2',
        topic: 'Graphs',
        prompt: 'Which graph traversal algorithm is best suited for finding the shortest path in an unweighted graph?',
        options: ['Depth-First Search (DFS)', 'Breadth-First Search (BFS)', 'Kruskal’s Algorithm', 'Topological Sort'],
        correctIndex: 1,
        explanation: 'BFS explores vertices level by level from the source, guaranteeing the shortest path in unweighted graphs.',
      },
      {
        id: 'q3',
        topic: 'Hashing',
        prompt: 'Which data structure supports amortized O(1) lookup and insertion for detecting duplicate elements in an unsorted array?',
        options: ['LinkedList', 'HashSet', 'PriorityQueue', 'Stack'],
        correctIndex: 1,
        explanation: 'A HashSet uses hashing for average O(1) contains and add operations.',
      },
      {
        id: 'q4',
        topic: 'Arrays',
        prompt: 'Kadane’s Algorithm solves which classic problem in O(n) time and O(1) space?',
        options: ['Longest Common Subsequence', 'Maximum Subarray Sum', 'Cycle Detection in Linked List', 'Minimum Spanning Tree'],
        correctIndex: 1,
        explanation: 'Kadane’s Algorithm tracks the maximum sum ending at each index to find the maximum contiguous subarray sum.',
      },
      {
        id: 'q5',
        topic: 'Dynamic Programming',
        prompt: 'What two properties indicate a problem is suitable for Dynamic Programming?',
        options: [
          'Greedy choice & divide-and-conquer',
          'Optimal substructure & overlapping subproblems',
          'Bipartite graph & cycle absence',
          'Constant space & linear sorting',
        ],
        correctIndex: 1,
        explanation: 'DP applies when optimal solutions build on optimal sub-solutions and subproblems repeat.',
      },
    ],
  },
  {
    id: 'assess-java',
    title: 'Java & Spring Boot Backend Engineering',
    topic: 'Java & Spring',
    difficulty: 'Intermediate',
    durationMinutes: 10,
    questionCount: 5,
    description: 'Validate understanding of Java collections, JVM memory, REST semantics, and Spring dependency injection.',
    questions: [
      {
        id: 'jq1',
        topic: 'Spring Boot',
        prompt: 'Which Spring annotation marks a class as a RESTful controller combining @Controller and @ResponseBody?',
        options: ['@Service', '@RestController', '@Repository', '@Configuration'],
        correctIndex: 1,
        explanation: '@RestController combines @Controller and @ResponseBody for JSON/HTTP API endpoints.',
      },
      {
        id: 'jq2',
        topic: 'Java Collections',
        prompt: 'Which Java Map implementation maintains insertion order of keys?',
        options: ['HashMap', 'TreeMap', 'LinkedHashMap', 'ConcurrentHashMap'],
        correctIndex: 2,
        explanation: 'LinkedHashMap preserves insertion order via a doubly-linked list running through its entries.',
      },
      {
        id: 'jq3',
        topic: 'REST APIs',
        prompt: 'Which HTTP status code is most appropriate when a POST request successfully creates a new resource?',
        options: ['200 OK', '201 Created', '204 No Content', '409 Conflict'],
        correctIndex: 1,
        explanation: '201 Created indicates a new resource was created as a result of the request.',
      },
      {
        id: 'jq4',
        topic: 'Java Core',
        prompt: 'In Java 21, why is constructor injection generally preferred over field @Autowired injection in Spring?',
        options: [
          'It bypasses the Spring IoC container',
          'It allows final immutable dependencies and easier unit testing without reflection',
          'It disables singleton bean scoping',
          'It automatically creates database indexes',
        ],
        correctIndex: 1,
        explanation: 'Constructor injection makes dependencies explicit, allows final fields, and simplifies unit testing.',
      },
      {
        id: 'jq5',
        topic: 'Databases',
        prompt: 'Which Spring Data annotation configures a Java class as a MongoDB collection document?',
        options: ['@Entity', '@Document', '@Table', '@Schema'],
        correctIndex: 1,
        explanation: 'Spring Data MongoDB uses @Document to map a domain class to a MongoDB collection.',
      },
    ],
  },
  {
    id: 'assess-react',
    title: 'React & Modern Frontend Architecture',
    topic: 'React',
    difficulty: 'Beginner–Intermediate',
    durationMinutes: 8,
    questionCount: 5,
    description: 'Test hooks lifecycle, state updates, memoization, routing, and accessibility fundamentals.',
    questions: [
      {
        id: 'rq1',
        topic: 'Hooks',
        prompt: 'What happens if you pass an empty dependency array [] to useEffect in React?',
        options: [
          'It runs on every render',
          'It runs once after initial mount (and cleanup on unmount)',
          'It never runs',
          'It causes an infinite loop',
        ],
        correctIndex: 1,
        explanation: 'An empty dependency array runs the effect once after mount and its cleanup on unmount.',
      },
      {
        id: 'rq2',
        topic: 'State',
        prompt: 'Why should React state never be mutated directly (e.g., array.push instead of creating a new array)?',
        options: [
          'JavaScript forbids mutating arrays',
          'React relies on reference inequality (Object.is) to detect state changes and trigger re-renders',
          'Vite fails to compile mutated arrays',
          'Tailwind CSS requires immutable arrays',
        ],
        correctIndex: 1,
        explanation: 'React performs shallow reference comparison; mutating the existing object keeps the same reference.',
      },
      {
        id: 'rq3',
        topic: 'Rendering',
        prompt: 'Why is providing a stable unique key prop important when rendering lists in React?',
        options: [
          'It encrypts list data in the DOM',
          'It helps React reconcile which items changed, were added, or removed',
          'It sets CSS grid column widths automatically',
          'It prevents Axios network errors',
        ],
        correctIndex: 1,
        explanation: 'Keys give elements a stable identity during React reconciliation.',
      },
      {
        id: 'rq4',
        topic: 'Routing',
        prompt: 'In React Router, which component renders the matched child route inside a shared layout?',
        options: ['<Switch />', '<Outlet />', '<Portal />', '<Slot />'],
        correctIndex: 1,
        explanation: '<Outlet /> renders nested child routes inside parent route layout components.',
      },
      {
        id: 'rq5',
        topic: 'Accessibility',
        prompt: 'Which HTML element is most semantic and accessible for triggering an in-page modal action?',
        options: ['<div onClick={...}>', '<span role="link">', '<button type="button">', '<a href="#">'],
        correctIndex: 2,
        explanation: 'Native <button> elements provide built-in keyboard focus, Enter/Space activation, and screen-reader semantics.',
      },
    ],
  },
];

export const INITIAL_ASSESSMENT_HISTORY = [
  {
    id: 'hist-1',
    assessmentId: 'assess-react',
    title: 'React & Modern Frontend Architecture',
    date: '2026-11-24',
    score: 80,
    correct: 4,
    total: 5,
    durationUsed: '04:18',
  },
  {
    id: 'hist-2',
    assessmentId: 'assess-java',
    title: 'Java & Spring Boot Backend Engineering',
    date: '2026-11-18',
    score: 70,
    correct: 7,
    total: 10,
    durationUsed: '08:42',
  },
  {
    id: 'hist-3',
    assessmentId: 'assess-dsa',
    title: 'Data Structures & Algorithms — Core Patterns',
    date: '2026-11-10',
    score: 60,
    correct: 3,
    total: 5,
    durationUsed: '09:05',
  },
];

export const CAREER_RECOMMENDATIONS = [
  {
    id: 'role-fullstack',
    role: 'Full Stack Developer',
    matchPercentage: 84,
    demand: 'Very High',
    avgSalary: '₹8–16 LPA',
    openingsCount: 142,
    requiredSkills: ['React', 'JavaScript', 'Java', 'Spring Boot', 'SQL', 'MongoDB', 'DSA'],
    matchedSkills: ['React', 'JavaScript', 'SQL', 'MongoDB'],
    missingSkills: ['DSA (Advanced)', 'Spring Boot Security', 'Docker'],
    summary:
      'Strong alignment with your React + Tailwind frontend foundation and growing Java/MongoDB backend portfolio.',
    growthPath: 'Full Stack Engineer → Senior Product Engineer → Staff Architect',
  },
  {
    id: 'role-frontend',
    role: 'Frontend Developer',
    matchPercentage: 89,
    demand: 'High',
    avgSalary: '₹7–14 LPA',
    openingsCount: 98,
    requiredSkills: ['React', 'JavaScript', 'Tailwind CSS', 'TypeScript', 'Testing', 'Web Performance'],
    matchedSkills: ['React', 'JavaScript', 'Tailwind CSS'],
    missingSkills: ['TypeScript', 'Vitest / Playwright', 'Core Web Vitals'],
    summary:
      'Highest immediate readiness based on your React projects, Meta certification, and 80%+ frontend scores.',
    growthPath: 'Frontend Engineer → UI Architecture Lead → Principal Frontend Engineer',
  },
  {
    id: 'role-java',
    role: 'Java Developer',
    matchPercentage: 72,
    demand: 'Very High',
    avgSalary: '₹7–15 LPA',
    openingsCount: 165,
    requiredSkills: ['Java', 'Spring Boot', 'SQL', 'DSA', 'Microservices', 'JUnit'],
    matchedSkills: ['Java', 'SQL', 'Spring Boot'],
    missingSkills: ['DSA', 'Microservices', 'JUnit 5'],
    summary:
      'Solid Java certification base; raising DSA and Spring Boot testing depth will unlock product-tier offers.',
    growthPath: 'Java Backend Developer → Distributed Systems Engineer → Tech Lead',
  },
  {
    id: 'role-backend',
    role: 'Backend Developer',
    matchPercentage: 74,
    demand: 'High',
    avgSalary: '₹8–17 LPA',
    openingsCount: 118,
    requiredSkills: ['Java', 'Spring Boot', 'SQL', 'MongoDB', 'Redis', 'Docker', 'System Design'],
    matchedSkills: ['Java', 'SQL', 'MongoDB', 'Docker'],
    missingSkills: ['System Design', 'Spring Security', 'Kubernetes'],
    summary:
      'Your Distributed Task Queue project and database background translate smoothly into API & platform roles.',
    growthPath: 'Backend Engineer → Senior API Architect → Platform Engineering Manager',
  },
  {
    id: 'role-sde',
    role: 'Software Engineer (SDE-1)',
    matchPercentage: 69,
    demand: 'Very High',
    avgSalary: '₹10–22 LPA',
    openingsCount: 210,
    requiredSkills: ['DSA', 'Java', 'System Design', 'SQL', 'Git & GitHub', 'Problem Solving'],
    matchedSkills: ['Java', 'SQL', 'Git & GitHub'],
    missingSkills: ['DSA (Graphs/DP)', 'Low-Level Design'],
    summary:
      'High compensation ceiling across product companies; primary unlock is consistent DSA problem-solving speed.',
    growthPath: 'SDE-1 → SDE-2 → Senior SDE → Staff Engineer',
  },
  {
    id: 'role-data',
    role: 'Data Analyst',
    matchPercentage: 64,
    demand: 'Moderate–High',
    avgSalary: '₹6–11 LPA',
    openingsCount: 74,
    requiredSkills: ['SQL', 'Python', 'Statistics', 'Power BI / Tableau', 'Excel', 'Data Storytelling'],
    matchedSkills: ['SQL'],
    missingSkills: ['Python (Pandas)', 'A/B Testing', 'BI Dashboards'],
    summary:
      'Your SQL foundation helps, though you would need Python data tooling and BI storytelling to transition.',
    growthPath: 'Data Analyst → Analytics Engineer → Lead Product Analyst',
  },
];

export const INITIAL_CHAT_MESSAGES = [
  {
    id: 'msg-1',
    sender: 'assistant',
    timestamp: 'Just now',
    content:
      'Hi Aditya! I am the CareerOS Assistant (demo mode using your sample profile data). Based on your current 74% readiness score, you are closest to **Frontend Developer (89%)** and **Full Stack Developer (84%)**. Ask me about missing skills, job fit, resume edits, or interview practice!',
  },
];

export const SUGGESTED_PROMPTS = [
  'What skills should I learn next?',
  'Am I ready for a Java Developer role?',
  'Which jobs match my profile?',
  'Generate interview questions for me.',
  'How can I improve my resume?',
  'Create a personalized study plan.',
];

export function generateMockAssistantReply(prompt, profile, roadmapTasks) {
  const lower = prompt.toLowerCase();
  const pendingCount = roadmapTasks.filter((t) => !t.completed).length;

  if (lower.includes('skill') && lower.includes('next')) {
    return [
      `Based on your target role (**${profile.targetRole}**) and current skill profile:`,
      `1. **DSA (40% vs 85% required)** — Highest leverage gap for technical screening rounds.`,
      `2. **Java & Spring Boot (55–60% vs 80–85% required)** — Focus on Collections, Streams, and JWT security.`,
      `3. **Docker & Testing** — Adding containerized builds and JUnit tests strengthens backend credibility.`,
      `\n*Tip: Completing your ${pendingCount} remaining roadmap tasks can meaningfully strengthen your placement readiness.*`,
    ].join('\n');
  }

  if (lower.includes('java')) {
    return [
      `For a **Java Developer** role, your sample match score is **72%** (nearly interview-ready, with two key gaps):`,
      `- **Already strong:** SQL (75%), Oracle Java Foundations cert, and your Distributed Task Queue project.`,
      `- **Close the gap:** Raise **DSA** from 40% to 75%+ and build one Spring Boot REST API with JUnit tests & JWT auth.`,
      `\nRecommendation: Spend 2 focused weeks on Java Collections + Spring Security before applying to SDE Backend roles.`,
    ].join('\n');
  }

  if (lower.includes('job') || lower.includes('match')) {
    return [
      `Top sample job matches for your current React + Java + SQL stack:`,
      `• **Full Stack Intern / SDE-1** at **Razorpay** (88% sample match) — Bengaluru / Hybrid`,
      `• **Frontend Engineer** at **Zoho** (91% sample match) — Chennai / On-site`,
      `• **Associate Software Engineer** at **Postman** (83% sample match) — Remote`,
      `\nOpen **Find Jobs** in the sidebar to inspect full skill requirements and submit an application.`,
    ].join('\n');
  }

  if (lower.includes('interview') || lower.includes('question')) {
    return [
      `Here are 4 tailored interview questions for **${profile.targetRole}**:`,
      `1. **React:** How does React's reconciliation use keys, and when would you reach for \`useMemo\` vs restructuring state?`,
      `2. **Java/Spring:** Explain the difference between \`HashMap\` and \`ConcurrentHashMap\` and how Spring resolves circular dependencies.`,
      `3. **SQL/MongoDB:** When would you model data in MongoDB embeddings vs normalized relational tables with foreign keys?`,
      `4. **DSA:** Given an array of job intervals, how do you merge overlapping intervals in $O(n \\log n)$ time?`,
    ].join('\n');
  }

  if (lower.includes('resume')) {
    return [
      `Your sample resume score is **78/100** (ATS compatibility: 84%). Three quick upgrades:`,
      `• **Quantify project impact:** Replace "built an expense tracker" with measurable latency, test coverage, or bundle size numbers.`,
      `• **Add missing keywords:** *Unit Testing (JUnit)*, *Docker Compose*, *CI/CD*, and *System Design* appear frequently in target JDs.`,
      `• **Tighten top third:** Place your 6 core skills directly below Education for fast 6-second recruiter scanning.`,
    ].join('\n');
  }

  if (lower.includes('study') || lower.includes('plan')) {
    return [
      `Here is a **4-Week Sprint Plan** tailored to your ${pendingCount} pending roadmap items:`,
      `• **Week 1:** 10 Array/Sliding-Window/Tree DSA problems + Java Collections & Streams.`,
      `• **Week 2:** 10 Graph/DP DSA problems + Spring Boot JWT authentication module.`,
      `• **Week 3:** Containerize CareerOS with Docker, add JUnit/Vitest tests, and update your resume.`,
      `• **Week 4:** Take the 3 CareerOS Skill Assessments and run 2 mock technical interviews.`,
    ].join('\n');
  }

  return [
    `Here is a quick snapshot based on your CareerOS demo profile (**${profile.fullName}**, ${profile.branch}):`,
    `• **Current Readiness:** 74% (sample indicator) — **${pendingCount} roadmap tasks** left.`,
    `• **Top Role Fit:** Frontend Developer (89%) & Full Stack Developer (84%).`,
    `• **Immediate Next Step:** Prioritize **DSA problem-solving** and **Spring Boot API testing** to unlock SDE-1 shortlists.`,
  ].join('\n');
}
