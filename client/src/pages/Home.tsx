import { useState } from 'react';
import { Shield, Code, Zap } from 'lucide-react';
import FileUploader from '@/components/FileUploader';
import CodeEditor from '@/components/CodeEditor';
import ValidationPanel, { ValidationIssue } from '@/components/ValidationPanel';
import StatsCards from '@/components/StatsCards';
import ThemeToggle from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { scriptAnalysisApi, AnalysisResult } from '@/lib/scriptAnalysis';
import { useToast } from '@/hooks/use-toast';

// Remove mock validation logic - now using real API

export default function Home() {
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [scriptContent, setScriptContent] = useState('');
  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [highlightLines, setHighlightLines] = useState<number[]>([]);
  const [currentAnalysis, setCurrentAnalysis] = useState<AnalysisResult | null>(null);
  const { toast } = useToast();

  const handleFileSelect = (file: File, content: string) => {
    setCurrentFile(file);
    setScriptContent(content);
    setValidationIssues([]);
    setHighlightLines([]);
    console.log('File loaded:', file.name);
  };

  const handleValidate = async () => {
    if (!currentFile) return;
    
    setIsValidating(true);
    console.log('Starting validation...');
    
    try {
      const result = await scriptAnalysisApi.analyzeScript(currentFile);
      setCurrentAnalysis(result);
      setValidationIssues(result.issues);
      setHighlightLines(result.issues.filter(i => i.line).map(i => i.line!));
      
      toast({
        title: "Phân tích hoàn thành",
        description: `Tìm thấy ${result.issues.length} vấn đề trong script`,
      });
      
      console.log('Validation completed, found', result.issues.length, 'issues');
    } catch (error) {
      console.error('Validation failed:', error);
      toast({
        title: "Lỗi phân tích",
        description: error instanceof Error ? error.message : "Không thể phân tích script",
        variant: "destructive"
      });
    } finally {
      setIsValidating(false);
    }
  };

  const handleGoToLine = (line: number) => {
    setHighlightLines([line]);
    console.log('Navigating to line:', line);
  };

  const handleApplyFix = async (issueId: string) => {
    const issue = validationIssues.find(i => i.id === issueId);
    if (!issue || !currentAnalysis) return;
    
    try {
      let fixType = 'auto-fix';
      if (issue.title.includes('kiểm tra điểm')) {
        fixType = 'add-validation';
      }
      
      const result = await scriptAnalysisApi.applyFix(currentAnalysis.id, issueId, fixType);
      
      if (result.success) {
        setScriptContent(result.fixedContent);
        setValidationIssues(prev => prev.filter(i => i.id !== issueId));
        
        toast({
          title: "Đã áp dụng sửa",
          description: result.appliedFix.description,
        });
        
        console.log('Applied fix for issue:', issueId);
      }
    } catch (error) {
      console.error('Failed to apply fix:', error);
      toast({
        title: "Lỗi áp dụng sửa",
        description: error instanceof Error ? error.message : "Không thể áp dụng sửa",
        variant: "destructive"
      });
    }
  };

  const stats = currentAnalysis ? {
    totalIssues: currentAnalysis.stats.totalIssues,
    errors: currentAnalysis.stats.errors,
    warnings: currentAnalysis.stats.warnings,
    suggestions: currentAnalysis.stats.suggestions,
    filesProcessed: 1,
    lastValidation: new Date()
  } : {
    totalIssues: 0,
    errors: 0,
    warnings: 0,
    suggestions: 0,
    filesProcessed: currentFile ? 1 : 0,
    lastValidation: undefined
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary text-primary-foreground rounded-lg">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold">VLT Script Validator</h1>
                <p className="text-sm text-muted-foreground">
                  Công cụ kiểm tra và sửa lỗi script Võ Lâm Truyền Kỳ
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Stats Cards */}
        <StatsCards stats={stats} />

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-0">
          {/* Left Column - File Upload and Controls */}
          <div className="space-y-4">
            <FileUploader onFileSelect={handleFileSelect} />
            
            {currentFile && (
              <Card className="p-4">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Code className="w-5 h-5 text-primary" />
                    <h3 className="font-semibold">Điều khiển</h3>
                  </div>
                  
                  <Button
                    onClick={handleValidate}
                    disabled={!scriptContent || isValidating}
                    className="w-full"
                    data-testid="button-validate"
                  >
                    <Zap className="w-4 h-4 mr-2" />
                    {isValidating ? 'Đang kiểm tra...' : 'Kiểm tra Script'}
                  </Button>
                  
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>• Phát hiện lỗi syntax và logic</p>
                    <p>• Kiểm tra tính nhất quán</p>
                    <p>• Đề xuất cách sửa lỗi</p>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* Middle Column - Code Editor */}
          <div className="lg:col-span-2 space-y-4">
            {currentFile ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[600px]">
                <div className="lg:col-span-2">
                  <CodeEditor
                    content={scriptContent}
                    onContentChange={setScriptContent}
                    language="lua"
                    filename={currentFile.name}
                    highlightLines={highlightLines}
                  />
                </div>
                <div>
                  <ValidationPanel
                    issues={validationIssues}
                    onGoToLine={handleGoToLine}
                    onApplyFix={handleApplyFix}
                    isValidating={isValidating}
                  />
                </div>
              </div>
            ) : (
              <Card className="h-[600px] flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center">
                    <Code className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">
                      Chưa có file script
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Upload file script Lua để bắt đầu kiểm tra lỗi
                    </p>
                  </div>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}