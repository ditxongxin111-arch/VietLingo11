import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { VLTLuaAnalyzer } from "./luaAnalyzer";
import { z } from "zod";

// Extend Express Request to include file
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    if (file.originalname.endsWith('.lua') || file.originalname.endsWith('.txt')) {
      cb(null, true);
    } else {
      cb(new Error('Only .lua and .txt files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Script analysis endpoint
  app.post('/api/analyze-script', upload.single('script'), async (req: MulterRequest, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const filename = req.file.originalname;
      const content = req.file.buffer.toString('utf-8');

      // Create analyzer and run analysis
      const analyzer = new VLTLuaAnalyzer(content);
      const issues = analyzer.analyze();
      const stats = analyzer.getStats();

      // Count issues by type
      const errorCount = issues.filter(i => i.type === 'error').length;
      const warningCount = issues.filter(i => i.type === 'warning').length;
      const suggestionCount = issues.filter(i => i.type === 'suggestion').length;

      // Save analysis to storage
      const analysis = await storage.saveScriptAnalysis({
        filename,
        content,
        issues,
        totalIssues: issues.length,
        errors: errorCount,
        warnings: warningCount,
        suggestions: suggestionCount
      });

      res.json({
        id: analysis.id,
        filename,
        issues,
        stats: {
          totalIssues: issues.length,
          errors: errorCount,
          warnings: warningCount,
          suggestions: suggestionCount,
          ...stats
        }
      });
    } catch (error) {
      console.error('Analysis error:', error);
      res.status(500).json({ 
        error: 'Failed to analyze script',
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Get script analysis by ID
  app.get('/api/analysis/:id', async (req, res) => {
    try {
      const analysis = await storage.getScriptAnalysis(req.params.id);
      if (!analysis) {
        return res.status(404).json({ error: 'Analysis not found' });
      }
      res.json(analysis);
    } catch (error) {
      console.error('Get analysis error:', error);
      res.status(500).json({ error: 'Failed to get analysis' });
    }
  });

  // Get recent analyses
  app.get('/api/recent-analyses', async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const analyses = await storage.getRecentAnalyses(limit);
      res.json(analyses);
    } catch (error) {
      console.error('Get recent analyses error:', error);
      res.status(500).json({ error: 'Failed to get recent analyses' });
    }
  });

  // Apply fix suggestion endpoint
  app.post('/api/apply-fix', async (req, res) => {
    try {
      const { analysisId, issueId, fixType } = req.body;
      
      // Get the analysis
      const analysis = await storage.getScriptAnalysis(analysisId);
      if (!analysis) {
        return res.status(404).json({ error: 'Analysis not found' });
      }

      // Find the issue
      const issue = analysis.issues.find(i => i.id === issueId);
      if (!issue) {
        return res.status(404).json({ error: 'Issue not found' });
      }

      // Apply fix based on issue type
      let fixedContent = analysis.content;
      
      if (fixType === 'add-validation' && issue.line) {
        // Add validation to function
        const lines = analysis.content.split('\n');
        const functionStartIndex = issue.line - 1;
        
        const validationCode = [
          '\tlocal nSilverCount = CalcEquiproomItemCount(6,1,6489,1)',
          '\tif nSilverCount<1 then',
          '\t\tSay("x­a råi diÔm~!")',
          '\t\treturn 0;',
          '\tend'
        ];
        
        lines.splice(functionStartIndex + 1, 0, ...validationCode);
        fixedContent = lines.join('\n');
      }
      
      res.json({
        success: true,
        fixedContent,
        appliedFix: {
          issueId,
          type: fixType,
          description: `Applied fix for: ${issue.title}`
        }
      });
    } catch (error) {
      console.error('Apply fix error:', error);
      res.status(500).json({ error: 'Failed to apply fix' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}