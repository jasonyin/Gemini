export enum Difficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard'
}

export interface MathProblem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number; // 0-4 corresponding to A-E
  topic: string; // e.g., "Geometry", "Probability"
  difficulty: Difficulty;
}

export enum GameState {
  MENU = 'MENU',
  TOPIC_SELECT = 'TOPIC_SELECT',
  LEADERBOARD = 'LEADERBOARD',
  LOADING = 'LOADING',
  PLAYING = 'PLAYING',
  EXPLANATION = 'EXPLANATION',
  MASTERY = 'MASTERY'
}

export interface UserProgress {
  consecutiveCorrect: number;
  totalSolved: number;
  // RANDOM: Any topic
  // DRILL: User selected specific topic, keep giving that topic
  // REMEDIAL: User failed, drilling specific concept until mastery
  currentMode: 'RANDOM' | 'DRILL' | 'REMEDIAL'; 
  targetTopic: string | null; 
  returnToMode: 'RANDOM' | 'DRILL'; // Where to go after Remedial mastery
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlocked: boolean;
  condition: (stats: UserStats) => boolean;
}

export interface UserStats {
  points: number;
  problemsSolved: number;
  topicCounts: Record<string, number>; // How many solved per topic
  streak: number;
  badges: string[]; // IDs of unlocked badges
}

export const AMC8_TOPICS = [
  "Number Theory",
  "Algebra",
  "Geometry",
  "Counting & Probability",
  "Logic & Puzzles",
  "Arithmetic"
];

export const BADGES_LIST: Badge[] = [
  {
    id: 'first_blood',
    name: 'First Steps',
    description: 'Solve your first problem',
    icon: '🌱',
    unlocked: false,
    condition: (stats) => stats.problemsSolved >= 1
  },
  {
    id: 'streak_3',
    name: 'On Fire',
    description: 'Get a streak of 3 correct answers',
    icon: '🔥',
    unlocked: false,
    condition: (stats) => stats.streak >= 3
  },
  {
    id: 'streak_10',
    name: 'Unstoppable',
    description: 'Get a streak of 10 correct answers',
    icon: '🚀',
    unlocked: false,
    condition: (stats) => stats.streak >= 10
  },
  {
    id: 'geometry_novice',
    name: 'Geometry Novice',
    description: 'Solve 5 Geometry problems',
    icon: 'uD83DuDCD0',
    unlocked: false,
    condition: (stats) => (stats.topicCounts['Geometry'] || 0) >= 5
  },
  {
    id: 'number_theory_novice',
    name: 'Number Ninja',
    description: 'Solve 5 Number Theory problems',
    icon: 'uD83DuDD22',
    unlocked: false,
    condition: (stats) => (stats.topicCounts['Number Theory'] || 0) >= 5
  },
  {
    id: 'algebra_novice',
    name: 'Algebra Ace',
    description: 'Solve 5 Algebra problems',
    icon: 'uD83EuDDEE',
    unlocked: false,
    condition: (stats) => (stats.topicCounts['Algebra'] || 0) >= 5
  },
  {
    id: 'points_1000',
    name: 'Math Millionaire',
    description: 'Earn 1000 points',
    icon: 'uD83DuDC8E',
    unlocked: false,
    condition: (stats) => stats.points >= 1000
  }
];