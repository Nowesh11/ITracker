export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  matric: string;
  degree: string;
  specialisation: string;
  facultySupervisor: string;
  company: string;
  supervisorName: string;
  supervisorDesignation: string;
  supervisorDept: string;
  trainStart: string; // ISO date
  trainEnd: string;   // ISO date
  semester: string;
  session: string;
  geminiApiKey: string;
}

export interface DayEntry {
  dayNum: number;      // 1-5 per week, continuous across logbook
  date: string;        // DD/MM/YYYY
  status: 'work' | 'leave' | 'holiday' | 'medical';
  briefNotes: string;  // User's short input
  generatedActivity: string; // AI-expanded bullet points
  aiGenerated: boolean;
}

export interface TaskSummary {
  taskNo: number;
  taskAssigned: string;       // Brief → expanded
  problemsAndSolutions: string;
  lessonsLearnt: string;
  supervisorComments: string;
  mark: string;               // 0-5 or A/B/C
  aiGenerated: boolean;
}

export interface WeekData {
  _id?: string;
  weekNum: number;       // 1-24
  logbookNum: 1 | 2 | 3; // LB1: 1-8, LB2: 9-16, LB3: 17-24
  days: DayEntry[];
  taskSummaries: TaskSummary[];
  supervisorOverallComment: string;
  overallMark: string;
  isComplete: boolean;
  weekBrief: string;     // Overall week summary (user input)
  skillsLearned: string[];
  toolsUsed: string[];
  workingDays: number;
  productivityScore: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PlanWeek {
  weekRange: string;    // e.g. "1-4"
  tasks: string;        // bullet points
  department: string;
}

export interface PlanOfTasks {
  _id?: string;
  weeks: PlanWeek[];
}

export interface FinalReport {
  _id?: string;
  abstract: string;
  acknowledgement: string;
  companyHistory: string;
  companyVision: string;
  companyMission: string;
  companyBusiness: string;
  companyClients: string;
  orgStructure: string;
  internRole: string;
  tasksAssigned: string;
  devicesUsed: string;
  problemsFaced: string;
  courseRelations: string;
  artifacts: string;
  skillsGained: string;
  initiatives: string;
  conclusion: string;
  suggestions: string;
  references: string;
}

export interface AnalyticsSummary {
  weeklyProductivity: { week: string; score: number; complete: boolean }[];
  logbookProgress: { name: string; complete: number; total: number }[];
  leaveSummary: { work: number; leave: number; holiday: number; medical: number };
  topSkills: string[];
  topTools: string[];
  overview: {
    totalWeeks: number;
    completedWeeks: number;
    avgProductivity: number;
    totalTasks: number;
    daysElapsed: number;
    daysTotal: number;
    daysRemaining: number;
    timeProgress: number;
    logbookProgress: number;
  };
}
