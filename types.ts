
export interface Task {
  title: string;
  duration: string;
}

export interface DailyPlan {
  day: number;
  date: string;
  goal: string;
  tasks: Task[];
  explanation: string;
}

export interface StudyPlan {
  id: string;
  subject: string;
  deadline: string;
  days: DailyPlan[];
  completedDayIndices: number[];
  createdAt: number;
}

export enum AppTab {
  PLANNER = 'planner',
  PROGRESS = 'progress',
  CHAT = 'chat',
  VOICE = 'voice',
  THINKING = 'thinking'
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

// Fix: Added missing ChatMessage interface
export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
