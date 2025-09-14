import { useState } from 'react';
import { Shield, Code, Zap } from 'lucide-react';
import FileUploader from '@/components/FileUploader';
import CodeEditor from '@/components/CodeEditor';
import ValidationPanel, { ValidationIssue } from '@/components/ValidationPanel';
import StatsCards from '@/components/StatsCards';
import ThemeToggle from '@/components/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

// Mock validation logic for demonstration
const validateLuaScript = (content: string): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];
  const lines = content.split('\n');
  
  // Check for missing No() function
  if (content.includes('"KÕt Thóc §èi Tho¹i",No') && !content.includes('function No()')) {
    issues.push({
      id: 'missing-no-function',
      type: 'error',
      severity: 'high',
      title: 'Hàm No() không được định nghĩa',
      description: 'Tất cả menu đều gọi hàm No() nhưng không tìm thấy định nghĩa.',
      line: lines.findIndex(line => line.includes('"KÕt Thóc §èi Tho¹i",No')) + 1,
      code: '{"KÕt Thóc §èi Tho¹i",No}',
      suggestion: 'Định nghĩa hàm No() hoặc thay thế bằng hàm khác',
      fixable: true
    });
  }
  
  // Check for ThieuLambong missing validation
  const thieuLambongMatch = content.match(/function ThieuLambong\(\)[^}]+/);
  if (thieuLambongMatch && !thieuLambongMatch[0].includes('nSilverCount')) {
    const lineIndex = lines.findIndex(line => line.includes('function ThieuLambong()'));
    issues.push({
      id: 'missing-validation-thieulambong',
      type: 'error',
      severity: 'critical',
      title: 'Thiếu kiểm tra điểm trong hàm ThieuLambong()',
      description: 'Hàm ThieuLambong() không kiểm tra nSilverCount nhưng vẫn tiêu thụ item.',
      line: lineIndex + 1,
      code: thieuLambongMatch[0],
      suggestion: 'Thêm kiểm tra nSilverCount giống như các hàm khác',
      fixable: true
    });
  }
  
  // Check for inconsistent function names
  const inconsistentFunctions = [
    { pattern: /function CaiBang123\(\)/, name: 'CaiBang123', suggestion: 'CaiBang' },
    { pattern: /function NguDocDa11o\(\)/, name: 'NguDocDa11o', suggestion: 'NguDocDao' }
  ];
  
  inconsistentFunctions.forEach(func => {
    const match = content.match(func.pattern);
    if (match) {
      const lineIndex = lines.findIndex(line => line.includes(`function ${func.name}()`));
      issues.push({
        id: `inconsistent-name-${func.name}`,
        type: 'warning',
        severity: 'medium',
        title: 'Tên hàm không nhất quán',
        description: `Hàm ${func.name}() có tên không chuẩn.`,
        line: lineIndex + 1,
        code: `function ${func.name}()`,
        suggestion: `Đổi tên thành ${func.suggestion}() để nhất quán`,
        fixable: true
      });
    }
  });
  
  // Check for commented code
  const commentedLines = lines
    .map((line, index) => ({ line, index: index + 1 }))
    .filter(({ line }) => line.trim().startsWith('--') && line.includes('function'));
    
  commentedLines.forEach(({ line, index }) => {
    issues.push({
      id: `commented-code-${index}`,
      type: 'suggestion',
      severity: 'low',
      title: 'Code bị comment không cần thiết',
      description: 'Có một số phần code bị comment có thể cần được xem xét.',
      line: index,
      code: line.trim(),
      suggestion: 'Xóa hoặc kích hoạt lại các dòng code này',
      fixable: false
    });
  });
  
  return issues;
};

export default function Home() {
  const [currentFile, setCurrentFile] = useState<File | null>(null);
  const [scriptContent, setScriptContent] = useState('');
  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([]);
  const [isValidating, setIsValidating] = useState(false);
  const [highlightLines, setHighlightLines] = useState<number[]>([]);

  const handleFileSelect = (file: File, content: string) => {
    setCurrentFile(file);
    setScriptContent(content);
    setValidationIssues([]);
    setHighlightLines([]);
    console.log('File loaded:', file.name);
  };

  const handleValidate = async () => {
    if (!scriptContent) return;
    
    setIsValidating(true);
    console.log('Starting validation...');
    
    // Simulate validation delay
    setTimeout(() => {
      const issues = validateLuaScript(scriptContent);
      setValidationIssues(issues);
      setHighlightLines(issues.filter(i => i.line).map(i => i.line!));
      setIsValidating(false);
      console.log('Validation completed, found', issues.length, 'issues');
    }, 1500);
  };

  const handleGoToLine = (line: number) => {
    setHighlightLines([line]);
    console.log('Navigating to line:', line);
  };

  const handleApplyFix = (issueId: string) => {
    const issue = validationIssues.find(i => i.id === issueId);
    if (!issue) return;
    
    // Remove the fixed issue
    setValidationIssues(prev => prev.filter(i => i.id !== issueId));
    console.log('Applied fix for issue:', issueId);
  };

  const stats = {
    totalIssues: validationIssues.length,
    errors: validationIssues.filter(i => i.type === 'error').length,
    warnings: validationIssues.filter(i => i.type === 'warning').length,
    suggestions: validationIssues.filter(i => i.type === 'suggestion').length,
    filesProcessed: currentFile ? 1 : 0,
    lastValidation: validationIssues.length > 0 ? new Date() : undefined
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