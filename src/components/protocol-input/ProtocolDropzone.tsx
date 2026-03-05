"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { FileText, Upload } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface ProtocolDropzoneProps {
  value: string;
  onChange: (text: string) => void;
}

export function ProtocolDropzone({ value, onChange }: ProtocolDropzoneProps) {
  const [fileName, setFileName] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = () => {
        onChange(reader.result as string);
      };
      reader.readAsText(file);
    },
    [onChange]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/plain": [".txt"] },
    multiple: false,
    noClick: true,
  });

  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-gray-700">
        Protocol Text
      </label>
      <div
        {...getRootProps()}
        className={cn(
          "relative rounded-lg border-2 border-dashed transition-colors",
          isDragActive
            ? "border-primary-500 bg-primary-50"
            : "border-gray-300 hover:border-gray-400"
        )}
      >
        <input {...getInputProps()} />

        {isDragActive && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-lg bg-primary-50/90">
            <Upload className="h-8 w-8 text-primary-600 mb-2" />
            <p className="text-sm font-medium text-primary-700">
              Drop your protocol file here
            </p>
          </div>
        )}

        <textarea
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setFileName(null);
          }}
          placeholder="Paste your lab protocol here, or drag and drop a .txt file..."
          rows={12}
          className="w-full resize-y rounded-lg border-0 bg-transparent px-4 py-3 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-0"
        />

        {fileName && (
          <div className="flex items-center gap-2 border-t border-gray-200 px-4 py-2 text-sm text-gray-600">
            <FileText className="h-4 w-4" />
            <span>{fileName}</span>
          </div>
        )}
      </div>
    </div>
  );
}
