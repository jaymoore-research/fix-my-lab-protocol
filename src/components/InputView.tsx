"use client";

import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  Loader2,
  Beaker,
  Sparkles,
  Camera,
  ChevronDown,
  ChevronRight,
  FileText,
  X,
  Wand2,
  Paperclip,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const SKILL_CHAR_LIMIT = 5000;
const COMMENT_CHAR_LIMIT = 3000;

interface InputViewProps {
  protocolText: string;
  setProtocolText: (text: string) => void;
  skillText: string;
  setSkillText: (text: string) => void;
  dataFiles: File[];
  onDataFileDrop: (files: File[]) => void;
  onRemoveDataFile: (index: number) => void;
  comments: string;
  setComments: (text: string) => void;
  uploading: boolean;
  fileName: string | null;
  onFileDrop: (files: File[]) => void;
  onAnalyze: () => void;
  onLoadExample: () => void;
  onLoadTest?: () => void;
}

export function InputView({
  protocolText,
  setProtocolText,
  skillText,
  setSkillText,
  dataFiles,
  onDataFileDrop,
  onRemoveDataFile,
  comments,
  setComments,
  uploading,
  fileName,
  onFileDrop,
  onAnalyze,
  onLoadExample,
  onLoadTest,
}: InputViewProps) {
  const [skillOpen, setSkillOpen] = useState(false);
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
            Upload a protocol document. Our AI will detect errors,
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
              Example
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

      {/* Protocol loaded indicator */}
      {protocolText && (
        <div className="flex items-center justify-between bg-slate-50 rounded-lg px-4 py-2.5 border border-slate-200">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-green-600" />
            <span className="text-sm text-slate-700">
              {fileName || "Protocol loaded"} ({protocolText.length.toLocaleString()} chars)
            </span>
          </div>
          <button
            onClick={() => setProtocolText("")}
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Add Notes — always open */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-sm font-medium text-slate-600">
            <MessageSquare className="w-3.5 h-3.5" />
            Notes <span className="font-normal text-slate-400">(optional)</span>
          </label>
          {comments && (
            <button
              type="button"
              onClick={() => setComments("")}
              className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-500 transition-colors"
            >
              <X className="w-3 h-3" />
              Clear
            </button>
          )}
        </div>
        <textarea
          value={comments}
          onChange={(e) =>
            setComments(e.target.value.slice(0, COMMENT_CHAR_LIMIT))
          }
          placeholder="Any observations, problems, or context about your experiment..."
          className="w-full h-28 p-3 rounded-lg border border-slate-200 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
        />
        <span className="text-xs text-slate-400">
          {comments.length.toLocaleString()} / {COMMENT_CHAR_LIMIT.toLocaleString()}
        </span>
      </div>

      {/* Attach Data — always open */}
      <DataSection
        dataFiles={dataFiles}
        onDataFileDrop={onDataFileDrop}
        onRemoveDataFile={onRemoveDataFile}
      />

      {/* Add Skill (collapsible) */}
      <SkillSection
        skillText={skillText}
        setSkillText={setSkillText}
        open={skillOpen || !!skillText}
        onToggle={() => setSkillOpen((v) => !v)}
      />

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

      {/* Test button — instant load with cached data (bottom corner) */}
      {onLoadTest && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={onLoadTest}
            className="text-[10px] text-slate-300 hover:text-slate-400 transition-colors"
          >
            test
          </button>
        </div>
      )}
    </div>
  );
}

function SkillSection({
  skillText,
  setSkillText,
  open,
  onToggle,
}: {
  skillText: string;
  setSkillText: (t: string) => void;
  open: boolean;
  onToggle: () => void;
}) {
  const onSkillFileDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const text = (reader.result as string).slice(0, SKILL_CHAR_LIMIT);
        setSkillText(text);
      };
      reader.readAsText(file);
    },
    [setSkillText]
  );

  const skillDropzone = useDropzone({
    onDrop: onSkillFileDrop,
    accept: { "text/plain": [".txt"], "text/markdown": [".md"] },
    maxFiles: 1,
    maxSize: 100 * 1024,
    noClick: false,
    noDrag: false,
  });

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
      >
        {open ? (
          <ChevronDown className="w-3.5 h-3.5" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5" />
        )}
        <Wand2 className="w-3.5 h-3.5" />
        Add Skill
        {skillText && (
          <span className="ml-auto text-xs text-slate-400">
            {skillText.length.toLocaleString()} / {SKILL_CHAR_LIMIT.toLocaleString()} chars
          </span>
        )}
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-slate-100">
          <p className="text-xs text-slate-500 pt-3">
            Paste or drop a skill file (.md / .txt) with domain-specific interpretation instructions — e.g. &quot;RNA QC interpretation&quot; or &quot;Western blot troubleshooting&quot;.
          </p>

          {/* Skill file drop */}
          <div
            {...skillDropzone.getRootProps()}
            className={`border border-dashed rounded-lg px-4 py-3 text-center cursor-pointer transition-colors text-xs ${
              skillDropzone.isDragActive
                ? "border-blue-400 bg-blue-50"
                : "border-slate-300 hover:border-blue-300 hover:bg-slate-50"
            }`}
          >
            <input {...skillDropzone.getInputProps()} />
            <div className="flex items-center justify-center gap-1.5 text-slate-500">
              <FileText className="w-3.5 h-3.5" />
              Drop .md or .txt skill file
            </div>
          </div>

          {/* Skill text area */}
          <textarea
            value={skillText}
            onChange={(e) =>
              setSkillText(e.target.value.slice(0, SKILL_CHAR_LIMIT))
            }
            placeholder="Or paste skill instructions here..."
            className="w-full h-28 p-3 rounded-lg border border-slate-200 text-xs font-mono text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
          />

          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">
              {skillText.length.toLocaleString()} / {SKILL_CHAR_LIMIT.toLocaleString()}
            </span>
            {skillText && (
              <button
                type="button"
                onClick={() => setSkillText("")}
                className="flex items-center gap-1 text-xs text-slate-400 hover:text-red-500 transition-colors"
              >
                <X className="w-3 h-3" />
                Clear
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function DataSection({
  dataFiles,
  onDataFileDrop,
  onRemoveDataFile,
}: {
  dataFiles: File[];
  onDataFileDrop: (files: File[]) => void;
  onRemoveDataFile: (index: number) => void;
}) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => onDataFileDrop(acceptedFiles),
    [onDataFileDrop]
  );

  const dataDropzone = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".heif"],
      "text/csv": [".csv"],
      "text/tab-separated-values": [".tsv"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
      "application/pdf": [".pdf"],
      "text/plain": [".txt", ".log"],
    },
    maxFiles: 5,
    maxSize: 20 * 1024 * 1024,
    disabled: dataFiles.length >= 5,
  });

  return (
    <div className="space-y-2">
      <label className="flex items-center gap-1.5 text-sm font-medium text-slate-600">
        <Paperclip className="w-3.5 h-3.5" />
        Experiment Data <span className="font-normal text-slate-400">(optional)</span>
        {dataFiles.length > 0 && (
          <span className="ml-auto text-xs text-slate-400">
            {dataFiles.length} file{dataFiles.length !== 1 ? "s" : ""}
          </span>
        )}
      </label>

      <p className="text-xs text-slate-500">
        Upload gel images, instrument exports, plate reader data, etc.
      </p>

      {dataFiles.length < 5 && (
        <div
          {...dataDropzone.getRootProps()}
          className={`border border-dashed rounded-lg px-4 py-3 text-center cursor-pointer transition-colors text-xs ${
            dataDropzone.isDragActive
              ? "border-blue-400 bg-blue-50"
              : "border-slate-300 hover:border-blue-300 hover:bg-slate-50"
          }`}
        >
          <input {...dataDropzone.getInputProps()} />
          <div className="flex items-center justify-center gap-1.5 text-slate-500">
            <Upload className="w-3.5 h-3.5" />
            Drop files or click to browse (max 5)
          </div>
        </div>
      )}

      {dataFiles.length > 0 && (
        <ul className="space-y-1">
          {dataFiles.map((f, i) => (
            <li
              key={`${f.name}-${i}`}
              className="flex items-center justify-between px-3 py-1.5 rounded bg-slate-50 text-xs text-slate-700"
            >
              <span className="truncate">{f.name}</span>
              <button
                type="button"
                onClick={() => onRemoveDataFile(i)}
                className="ml-2 text-slate-400 hover:text-red-500 transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
