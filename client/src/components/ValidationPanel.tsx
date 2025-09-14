import { useState } from 'react';
import { AlertTriangle, AlertCircle, Info, CheckCircle, ChevronDown, ChevronRight, Bug, Code } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

export interface ValidationIssue {
  id: string;
  type: 'error' | 'warning' | 'suggestion';
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  line?: number;
  column?: number;
  code: string;
  suggestion?: string;
  fixable?: boolean;
}

interface ValidationPanelProps {
  issues: ValidationIssue[];
  onGoToLine?: (line: number) => void;
  onApplyFix?: (issueId: string) => void;
  isValidating?: boolean;
}

const severityConfig = {
  critical: { icon: AlertTriangle, color: 'destructive', label: 'Critical' },
  high: { icon: AlertCircle, color: 'destructive', label: 'High' },
  medium: { icon: AlertTriangle, color: 'warning', label: 'Medium' },
  low: { icon: Info, color: 'secondary', label: 'Low' }
} as const;

const typeConfig = {
  error: { icon: Bug, color: 'destructive', label: 'Lỗi' },
  warning: { icon: AlertTriangle, color: 'warning', label: 'Cảnh báo' },
  suggestion: { icon: Info, color: 'secondary', label: 'Đề xuất' }
} as const;

export default function ValidationPanel({
  issues,
  onGoToLine,
  onApplyFix,
  isValidating = false
}: ValidationPanelProps) {
  const [expandedIssues, setExpandedIssues] = useState<Set<string>>(new Set());
  const [filterType, setFilterType] = useState<string>('all');

  const toggleIssue = (issueId: string) => {
    const newExpanded = new Set(expandedIssues);
    if (newExpanded.has(issueId)) {
      newExpanded.delete(issueId);
    } else {
      newExpanded.add(issueId);
    }
    setExpandedIssues(newExpanded);
  };

  const filteredIssues = issues.filter(issue => 
    filterType === 'all' || issue.type === filterType
  );

  const issuesByType = {
    error: issues.filter(i => i.type === 'error').length,
    warning: issues.filter(i => i.type === 'warning').length,
    suggestion: issues.filter(i => i.type === 'suggestion').length
  };

  const goToLine = (line?: number) => {
    if (line && onGoToLine) {
      onGoToLine(line);
      console.log('Navigate to line:', line);
    }
  };

  const applyFix = (issueId: string) => {
    if (onApplyFix) {
      onApplyFix(issueId);
      console.log('Apply fix for issue:', issueId);
    }
  };

  return (
    <Card className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Kết quả kiểm tra</h3>
          {isValidating && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              Đang kiểm tra...
            </div>
          )}
        </div>

        {/* Summary */}
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Bug className="w-4 h-4 text-destructive" />
            <span className="text-sm font-medium" data-testid="count-errors">
              {issuesByType.error} lỗi
            </span>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-yellow-500" />
            <span className="text-sm font-medium" data-testid="count-warnings">
              {issuesByType.warning} cảnh báo
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-500" />
            <span className="text-sm font-medium" data-testid="count-suggestions">
              {issuesByType.suggestion} đề xuất
            </span>
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2">
          <Button
            variant={filterType === 'all' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterType('all')}
            data-testid="filter-all"
          >
            Tất cả ({issues.length})
          </Button>
          <Button
            variant={filterType === 'error' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterType('error')}
            data-testid="filter-errors"
          >
            Lỗi ({issuesByType.error})
          </Button>
          <Button
            variant={filterType === 'warning' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterType('warning')}
            data-testid="filter-warnings"
          >
            Cảnh báo ({issuesByType.warning})
          </Button>
          <Button
            variant={filterType === 'suggestion' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilterType('suggestion')}
            data-testid="filter-suggestions"
          >
            Đề xuất ({issuesByType.suggestion})
          </Button>
        </div>
      </div>

      {/* Issues List */}
      <div className="flex-1 overflow-y-auto">
        {filteredIssues.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full p-8 text-center">
            <CheckCircle className="w-12 h-12 text-green-500 mb-4" />
            <h4 className="text-lg font-medium mb-2">Tuyệt vời!</h4>
            <p className="text-sm text-muted-foreground">
              {issues.length === 0 
                ? 'Không tìm thấy lỗi nào trong script của bạn.'
                : 'Không có vấn đề nào phù hợp với bộ lọc hiện tại.'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-2 p-4">
            {filteredIssues.map((issue) => {
              const TypeIcon = typeConfig[issue.type].icon;
              const isExpanded = expandedIssues.has(issue.id);
              
              return (
                <Collapsible key={issue.id}>
                  <CollapsibleTrigger asChild>
                    <div
                      className="w-full p-3 border rounded-lg hover-elevate cursor-pointer"
                      onClick={() => toggleIssue(issue.id)}
                      data-testid={`issue-${issue.id}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex-none mt-0.5">
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </div>
                        <TypeIcon className={`w-5 h-5 flex-none mt-0.5 ${
                          issue.type === 'error' ? 'text-destructive' : 
                          issue.type === 'warning' ? 'text-yellow-500' : 
                          'text-blue-500'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium text-sm truncate">
                              {issue.title}
                            </h4>
                            <Badge variant="outline" className="text-xs">
                              {severityConfig[issue.severity].label}
                            </Badge>
                            {issue.line && (
                              <Badge variant="secondary" className="text-xs">
                                Line {issue.line}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {issue.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CollapsibleTrigger>
                  
                  <CollapsibleContent>
                    <div className="ml-10 mt-2 p-4 bg-muted/30 rounded-lg space-y-3">
                      {/* Code snippet */}
                      <div>
                        <h5 className="text-xs font-medium mb-2">Code có vấn đề:</h5>
                        <div className="p-2 bg-card border rounded font-mono text-xs">
                          <code>{issue.code}</code>
                        </div>
                      </div>
                      
                      {/* Suggestion */}
                      {issue.suggestion && (
                        <div>
                          <h5 className="text-xs font-medium mb-2">Đề xuất sửa:</h5>
                          <p className="text-xs text-muted-foreground">
                            {issue.suggestion}
                          </p>
                        </div>
                      )}
                      
                      {/* Actions */}
                      <div className="flex gap-2">
                        {issue.line && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => goToLine(issue.line)}
                            data-testid={`button-goto-${issue.id}`}
                          >
                            <Code className="w-3 h-3 mr-1" />
                            Đến dòng {issue.line}
                          </Button>
                        )}
                        {issue.fixable && (
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => applyFix(issue.id)}
                            data-testid={`button-fix-${issue.id}`}
                          >
                            Áp dụng sửa
                          </Button>
                        )}
                      </div>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
}