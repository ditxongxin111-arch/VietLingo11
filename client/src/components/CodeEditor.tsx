import { useState, useEffect, useRef } from 'react';
import { Search, Copy, Download, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';

interface CodeEditorProps {
  content: string;
  onContentChange?: (content: string) => void;
  language?: string;
  readOnly?: boolean;
  highlightLines?: number[];
  filename?: string;
}

export default function CodeEditor({
  content,
  onContentChange,
  language = 'lua',
  readOnly = false,
  highlightLines = [],
  filename = 'script.lua'
}: CodeEditorProps) {
  const [editorContent, setEditorContent] = useState(content);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setEditorContent(content);
  }, [content]);

  const handleContentChange = (newContent: string) => {
    setEditorContent(newContent);
    onContentChange?.(newContent);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(editorContent);
      console.log('Code copied to clipboard');
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const downloadFile = () => {
    const blob = new Blob([editorContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    console.log('File downloaded:', filename);
  };

  const resetContent = () => {
    setEditorContent(content);
    onContentChange?.(content);
    console.log('Content reset to original');
  };

  const getLineNumbers = () => {
    const lines = editorContent.split('\n');
    return lines.map((_, index) => index + 1);
  };

  const highlightSearchTerm = (text: string) => {
    if (!searchTerm || !text) return text;
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
  };

  return (
    <Card className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono text-muted-foreground">
            {filename}
          </span>
          {language && (
            <span className="px-2 py-1 text-xs bg-primary text-primary-foreground rounded">
              {language.toUpperCase()}
            </span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsSearchVisible(!isSearchVisible)}
            data-testid="button-search"
          >
            <Search className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={copyToClipboard}
            data-testid="button-copy"
          >
            <Copy className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={downloadFile}
            data-testid="button-download"
          >
            <Download className="w-4 h-4" />
          </Button>
          {!readOnly && (
            <Button
              variant="ghost"
              size="sm"
              onClick={resetContent}
              data-testid="button-reset"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Search Bar */}
      {isSearchVisible && (
        <div className="p-4 border-b bg-muted/30">
          <Input
            placeholder="Tìm kiếm trong code..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-8"
            data-testid="input-search"
          />
        </div>
      )}

      {/* Editor Area */}
      <div className="flex flex-1 min-h-0">
        {/* Line Numbers */}
        <div className="flex-none w-12 bg-muted/50 border-r text-right text-sm text-muted-foreground font-mono">
          {getLineNumbers().map((lineNum) => (
            <div
              key={lineNum}
              className={`px-2 py-0.5 leading-6 ${
                highlightLines.includes(lineNum)
                  ? 'bg-destructive/20 text-destructive font-semibold'
                  : ''
              }`}
              data-testid={`line-number-${lineNum}`}
            >
              {lineNum}
            </div>
          ))}
        </div>

        {/* Code Content */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={editorContent}
            onChange={(e) => handleContentChange(e.target.value)}
            readOnly={readOnly}
            className="w-full h-full p-4 bg-transparent border-0 outline-0 resize-none font-mono text-sm leading-6 text-foreground"
            style={{ 
              fontFamily: 'JetBrains Mono, Fira Code, monospace',
              tabSize: 2
            }}
            spellCheck={false}
            data-testid="textarea-code"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between p-2 border-t bg-muted/30 text-xs text-muted-foreground">
        <span>
          Lines: {editorContent.split('\n').length} | 
          Characters: {editorContent.length}
        </span>
        <span className="font-mono">
          {language.toUpperCase()} | UTF-8
        </span>
      </div>
    </Card>
  );
}