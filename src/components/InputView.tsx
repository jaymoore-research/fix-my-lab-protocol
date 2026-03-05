"use client";

import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  Loader2,
  Beaker,
  Sparkles,
  ClipboardPaste,
  Camera,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface InputViewProps {
  protocolText: string;
  setProtocolText: (text: string) => void;
  uploading: boolean;
  fileName: string | null;
  onFileDrop: (files: File[]) => void;
  onAnalyze: () => void;
  onLoadExample: () => void;
}

export function InputView({
  protocolText,
  setProtocolText,
  uploading,
  fileName,
  onFileDrop,
  onAnalyze,
  onLoadExample,
}: InputViewProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => onFileDrop(acceptedFiles),
    [onFileDrop]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
      "text/plain": [".txt"],
      "image/*": [".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"],
    },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
  });

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Hero section */}
      <div className="relative rounded-2xl -mx-4 sm:-mx-6 px-4 sm:px-6 py-12 mb-2">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            Analyse Your Lab Protocol
          </h2>
          <p className="text-slate-600 text-lg max-w-xl mx-auto">
            Upload a protocol document or paste your protocol text. Our AI will detect errors,
            suggest optimizations, and generate an improved version.
          </p>
          <div className="pt-2">
            <Button
              variant="secondary"
              size="sm"
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onLoadExample();
              }}
            >
              <Beaker className="w-3.5 h-3.5" />
              Test: RNA Extraction
            </Button>
          </div>
        </div>
      </div>

      {/* File Upload */}
      <Card>
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive
              ? "border-blue-500 bg-blue-50"
              : "border-slate-300 hover:border-blue-400 hover:bg-slate-50"
          }`}
        >
          <input {...getInputProps()} />
          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
              <p className="text-slate-600">Extracting text from {fileName}...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="flex items-center gap-2">
                <Upload className="w-10 h-10 text-slate-400" />
                <Camera className="w-7 h-7 text-slate-300" />
              </div>
              <div>
                <p className="font-medium text-slate-700">
                  Drop your protocol file here, or click to browse
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  PDF, Word, Excel, Text, or take a photo (JPEG, PNG, HEIC) — up to 20MB
                </p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Divider */}
      <div className="flex items-center gap-4">
        <div className="flex-1 h-px bg-slate-200" />
        <span className="text-sm text-slate-400 font-medium">or paste your protocol</span>
        <div className="flex-1 h-px bg-slate-200" />
      </div>

      {/* Text Input */}
      <Card>
        <div className="flex items-center gap-2 mb-3">
          <ClipboardPaste className="w-4 h-4 text-slate-500" />
          <label className="text-sm font-medium text-slate-700">Protocol Text</label>
        </div>
        <textarea
          value={protocolText}
          onChange={(e) => setProtocolText(e.target.value)}
          placeholder={"Paste your laboratory protocol here...\n\nExample:\n1. Prepare lysis buffer: 50mM Tris-HCl pH 7.4, 150mM NaCl, 1% Triton X-100\n2. Harvest cells by centrifugation at 300g for 5 minutes\n3. Resuspend cell pellet in 500uL lysis buffer..."}
          className="w-full h-64 p-4 rounded-lg border border-slate-300 bg-white text-sm font-mono text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
        />
      </Card>

      {/* Analyze Button */}
      <div className="flex justify-center">
        <Button
          size="lg"
          onClick={onAnalyze}
          disabled={!protocolText.trim()}
        >
          <Sparkles className="w-4 h-4" />
          Analyse Protocol
        </Button>
      </div>
    </div>
  );
}
