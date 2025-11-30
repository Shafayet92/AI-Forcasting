
import React, { useState, useCallback } from 'react';
import { Icon } from './Icon';

interface FileUploadProps {
  onFileSelect: (files: File[]) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect }) => {
  const [fileNames, setFileNames] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (files: FileList | null) => {
    if (files && files.length > 0) {
      const fileArray = Array.from(files);
      setFileNames(fileArray.map(f => f.name));
      onFileSelect(fileArray);
    }
  };

  const onDragEnter = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);
  
  const onDragOver = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const onDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, [onFileSelect]);

  return (
    <div>
      <label
        htmlFor="file-upload"
        onDragEnter={onDragEnter}
        onDragLeave={onDragLeave}
        onDragOver={onDragOver}
        onDrop={onDrop}
        className={`flex flex-col justify-center items-center w-full h-32 px-4 transition bg-white border-2 ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300'} border-dashed rounded-md appearance-none cursor-pointer hover:border-indigo-400 focus:outline-none`}
      >
        <span className="flex items-center space-x-2 mb-2">
          <Icon name="uploadCloud" className={`w-8 h-8 ${isDragging ? 'text-indigo-600' : 'text-slate-500'}`} />
          <span className="font-medium text-slate-500">
            {fileNames.length > 0 ? 
                <span className="text-indigo-600 font-semibold">{fileNames.length} files selected</span> : 
                <>Drop files here, or <span className="text-indigo-600">browse</span></>
            }
          </span>
        </span>
        {fileNames.length > 0 && (
            <span className="text-xs text-slate-400 max-w-xs truncate text-center">
                {fileNames.join(', ')}
            </span>
        )}
        <input
          id="file-upload"
          type="file"
          name="file_upload"
          className="hidden"
          multiple
          onChange={(e) => handleFileChange(e.target.files)}
        />
      </label>
    </div>
  );
};

export default FileUpload;
