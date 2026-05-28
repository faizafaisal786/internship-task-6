export interface CategoryScore {
  name: string;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface JobMatch {
  score: number;
  feedback: string;
  missingKeywords: string[];
}

export interface AnalysisResult {
  overallScore: number;
  summary: string;
  categories: CategoryScore[];
  suggestions: string[];
  strengths: string[];
  analyzedWith: "ai" | "smart";
  wordCount: number;
  jobMatch?: JobMatch;
}
