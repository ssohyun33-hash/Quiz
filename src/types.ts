export type SubjectType = 'english' | 'korean' | 'math' | 'custom';

export interface MCQQuestion {
  q: string;
  a: string;
  b: string;
  c: string;
  d: string;
  correct_letter: 'A' | 'B' | 'C' | 'D';
}

export interface MatchingQuestion {
  word: string;
  correctDef: string;
  wrong1: string;
  wrong2: string;
  wrong3: string;
}

export interface EssayQuestion {
  prompt: string;
}

export interface MathQuestion {
  q: string;
}

export interface QuizStructure {
  mc?: MCQQuestion[];
  matching?: MatchingQuestion[];
  essay?: EssayQuestion[];
  questions?: MathQuestion[]; // Used for 'math' subject
}

export interface SavedAssessment {
  assignee: string;
  subject: SubjectType;
  structure: QuizStructure;
  answers: Record<string, string>;
  evalReport: string;
  score?: number;
  timestamp: number;
  difficulty: string;
}

export interface VocabResult {
  word: string;
  wordForm: string;
  meaning: string;
  exampleEasy: string;
  exampleMedium: string;
  exampleHard: string;
}

export interface MathSolveResult {
  problemStatement: string;
  steps: string[];
  finalAnswer: string;
}
