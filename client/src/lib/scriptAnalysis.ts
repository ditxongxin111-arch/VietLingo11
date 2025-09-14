import { ValidationIssue } from '@shared/schema';

export interface AnalysisResult {
  id: string;
  filename: string;
  issues: ValidationIssue[];
  stats: {
    totalIssues: number;
    errors: number;
    warnings: number;
    suggestions: number;
    totalLines: number;
    totalFunctions: number;
    menuOptions: number;
    functionsWithValidation: number;
    functionsWithoutValidation: number;
  };
}

export interface ApplyFixResult {
  success: boolean;
  fixedContent: string;
  appliedFix: {
    issueId: string;
    type: string;
    description: string;
  };
}

export const scriptAnalysisApi = {
  async analyzeScript(file: File): Promise<AnalysisResult> {
    const formData = new FormData();
    formData.append('script', file);

    const response = await fetch('/api/analyze-script', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to analyze script');
    }

    return response.json();
  },

  async getAnalysis(id: string): Promise<AnalysisResult> {
    const response = await fetch(`/api/analysis/${id}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get analysis');
    }

    return response.json();
  },

  async getRecentAnalyses(limit = 10): Promise<AnalysisResult[]> {
    const response = await fetch(`/api/recent-analyses?limit=${limit}`);
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get recent analyses');
    }

    return response.json();
  },

  async applyFix(analysisId: string, issueId: string, fixType: string): Promise<ApplyFixResult> {
    const response = await fetch('/api/apply-fix', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        analysisId,
        issueId,
        fixType,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to apply fix');
    }

    return response.json();
  },
};