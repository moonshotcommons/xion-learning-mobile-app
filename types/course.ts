// XION Course Learning Progress Types
export type Course = {
  id: string;
  title: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  category: string;
  description: string;
  completed: boolean;
  progress: number; // 0-100 percentage
  started_at?: string;
  completed_at?: string;
  created_at: string;
};

export type CourseProgress = {
  total: number;
  completed: number;
  inProgress: number;
  notStarted: number;
};

export type CourseCategory = {
  name: string;
  icon: string;
  color: string;
  count: number;
};

// Available course categories with their display properties
export const COURSE_CATEGORIES: CourseCategory[] = [
  { name: 'Fundamentals', icon: 'book.fill', color: '#4CAF50', count: 0 },
  { name: 'Smart Contracts', icon: 'doc.text.fill', color: '#2196F3', count: 0 },
  { name: 'Mobile Development', icon: 'phone.fill', color: '#FF9800', count: 0 },
  { name: 'DeFi', icon: 'chart.line.uptrend.xyaxis', color: '#9C27B0', count: 0 },
  { name: 'Advanced', icon: 'star.fill', color: '#F44336', count: 0 },
  { name: 'Getting Started', icon: 'play.fill', color: '#00BCD4', count: 0 },
];

// Difficulty level styling
export const DIFFICULTY_STYLES = {
  'Beginner': { color: '#4CAF50', emoji: '🟢' },
  'Intermediate': { color: '#FF9800', emoji: '🟡' },
  'Advanced': { color: '#F44336', emoji: '🔴' },
};