import FileUploader from '../FileUploader';

export default function FileUploaderExample() {
  const handleFileSelect = (file: File, content: string) => {
    console.log('File selected:', file.name, 'Content length:', content.length);
  };

  return (
    <div className="max-w-md">
      <FileUploader onFileSelect={handleFileSelect} />
    </div>
  );
}