import { useState, useCallback } from 'react';
import { Upload, File, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface FileUploaderProps {
  onFileSelect: (file: File, content: string) => void;
  acceptedFileTypes?: string;
  maxFileSize?: number;
}

export default function FileUploader({ 
  onFileSelect, 
  acceptedFileTypes = '.lua,.txt',
  maxFileSize = 5 * 1024 * 1024 // 5MB
}: FileUploaderProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string>('');

  const handleFileRead = useCallback((file: File) => {
    if (file.size > maxFileSize) {
      setError(`File quá lớn. Kích thước tối đa: ${Math.round(maxFileSize / (1024 * 1024))}MB`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setSelectedFile(file);
      setError('');
      onFileSelect(file, content);
      console.log('File uploaded:', file.name);
    };
    reader.onerror = () => {
      setError('Lỗi đọc file. Vui lòng thử lại.');
    };
    reader.readAsText(file, 'utf-8');
  }, [maxFileSize, onFileSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileRead(files[0]);
    }
  }, [handleFileRead]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileRead(files[0]);
    }
  }, [handleFileRead]);

  const clearFile = () => {
    setSelectedFile(null);
    setError('');
  };

  return (
    <Card className="p-6">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Upload className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Upload Script Lua</h3>
        </div>
        
        {!selectedFile ? (
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragOver
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50'
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            data-testid="file-dropzone"
          >
            <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg font-medium mb-2">
              Kéo thả file script Lua vào đây
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              Hoặc click để chọn file (.lua, .txt)
            </p>
            <input
              type="file"
              accept={acceptedFileTypes}
              onChange={handleFileInput}
              className="hidden"
              id="file-input"
              data-testid="input-file"
            />
            <label htmlFor="file-input">
              <Button variant="outline" asChild>
                <span className="cursor-pointer" data-testid="button-select-file">
                  Chọn File
                </span>
              </Button>
            </label>
          </div>
        ) : (
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-3">
              <File className="w-5 h-5 text-primary" />
              <div>
                <p className="font-medium" data-testid="text-filename">
                  {selectedFile.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={clearFile}
              data-testid="button-clear-file"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
            <p className="text-sm text-destructive" data-testid="text-error">
              {error}
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}