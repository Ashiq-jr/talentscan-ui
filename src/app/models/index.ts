export interface JobDescription {
  id: number;
  title: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export interface Candidate {
  id: number;
  name: string;
  email: string;
  phoneNumber?: string;
  createdAt: string;
  updatedAt: string;
  latestAnalysis?: AnalysisResult;
  jobDescription?: JobDescription;
}

export interface AnalysisResult {
  id: number;
  candidateId: number;
  jid: number;
  resultJson: string;
  createdAt: string;
}

export interface AnalysisData {
  MatchScore: number;
  MatchedSkills: string[];
  MissingSkills: string[];
  Recommendation: string;
  Analysis: string;
}

export interface Report {
  id: number;
  candidateName: string;
  candidateEmail: string;
  candidatePhone: string;
  jobTitle: string;
  resultJson: string;
  createdAt: string;
}

export interface AnalysisItem {
  id: number;
  candidateId: number;
  candidateName: string;
  candidateEmail: string;
  file: File;
  fileName: string;
  fileSize: number;
  status: 'pending' | 'analyzing' | 'completed' | 'error';
  matchScore?: number;
  result?: AnalysisData;
  mode: 'single' | 'batch';
}
