import React, { ChangeEvent } from 'react';
import { UploadCloud } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, disabled }) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto p-8 border-2 border-dashed border-slate-600 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors text-center cursor-pointer relative group">
      <input
        type="file"
        accept=".csv"
        onChange={handleChange}
        disabled={disabled}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
      />
      <div className="flex flex-col items-center justify-center space-y-4">
        <div className="p-4 bg-slate-700 rounded-full group-hover:bg-slate-600 transition-colors">
          <UploadCloud className="w-10 h-10 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-slate-200">อัปโหลดไฟล์ CSV</h3>
          <p className="text-sm text-slate-400 mt-1">รองรับไฟล์ H_ZCSR181H หรือ CSV ธุรกรรมอื่นๆ</p>
        </div>
      </div>
    </div>
  );
};
