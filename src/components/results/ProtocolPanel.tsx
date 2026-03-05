"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  FileText,
  FileDown,
  Copy,
  Check,
  Eye,
  Pencil,
  X,
  ScrollText,
  ChevronRight,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useProtocolContext, type UserNote } from "@/context/ProtocolContext";
import { exportToDocx, exportToPdf, copyToClipboard } from "@/lib/export";

const SOURCE_LABELS: Record<UserNote["source"], string> = {
  "common-issues": "Common Issues",
  literature: "Literature",
  community: "Community",
  reagents: "Reagents",
  manual: "Manual",
};

const SOURCE_COLORS: Record<UserNote["source"], string> = {
  "common-issues": "bg-orange-100 text-orange-700",
  literature: "bg-blue-100 text-blue-700",
  community: "bg-purple-100 text-purple-700",
  reagents: "bg-teal-100 text-teal-700",
  manual: "bg-slate-100 text-slate-700",
};

function plainToMarkdown(text: string): string {
  const lines = text.split("\n");
  const out: string[] = [];
  for (const line of lines) {
    const t = line.trim();
    if (!t) { out.push(""); continue; }
    if (t.startsWith("#")) { out.push(line); continue; }
    if (/^(\d+[\.\)]\s|[-*\u2022\u2013]\s)/.test(t)) { out.push(line); continue; }
    if (t === t.toUpperCase() && /[A-Z]/.test(t) && t.length > 2 && t.length < 80) {
      out.push(`## ${t}`); continue;
    }
    if (t.endsWith(":") && t.length < 80 && !/^\d/.test(t)) {
      out.push(`## ${t}`); continue;
    }
    if (/^(step\s*\d+[\s:]|\d+[\.\)]\s)/i.test(t)) { out.push(line); continue; }
    out.push(line);
  }
  return out.join("\n");
}

interface ProtocolPanelProps {
  protocolTitle: string;
  activeTab: string;
}

export function ProtocolPanel({ protocolTitle, activeTab }: ProtocolPanelProps) {
  const {
    workingText,
    updateWorkingText,
    notes,
    insertNote,
    removeNote,
    panelOpen,
    setPanelOpen,
  } = useProtocolContext();

  const [editing, setEditing] = useState(false);
  const [copied, setCopied] = useState(false);

  // Auto-collapse when Review tab is active
  const isReviewTab = activeTab === "review";

  // If Review tab is active, don't render the panel
  if (isReviewTab) return null;

  const uninserteCount = notes.filter((n) => !n.inserted).length;

  // Collapsed state
  if (!panelOpen) {
    return (
      <button
        onClick={() => setPanelOpen(true)}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2 bg-white border border-r-0 border-slate-200 rounded-l-lg px-2 py-4 shadow-lg hover:shadow-xl hover:bg-slate-50 transition-all group"
      >
        <ScrollText className="w-4 h-4 text-slate-500 group-hover:text-blue-600" />
        <span
          className="text-[10px] font-semibold text-slate-500 group-hover:text-blue-600"
          style={{ writingMode: "vertical-rl" }}
        >
          Protocol
        </span>
        {uninserteCount > 0 && (
          <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center">
            {uninserteCount}
          </span>
        )}
        <ChevronRight className="w-3 h-3 text-slate-400 rotate-180" />
      </button>
    );
  }

  // Expanded state
  return (
    <>
      {/* Mobile overlay backdrop */}
      <div
        className="fixed inset-0 bg-black/30 z-40 lg:hidden"
        onClick={() => setPanelOpen(false)}
      />

      {/* Panel */}
      <div className="fixed right-0 top-0 bottom-0 z-50 w-full sm:w-[400px] bg-white border-l border-slate-200 shadow-2xl flex flex-col">
        {/* Toolbar */}
        <div className="flex items-center gap-2 px-3 py-2.5 border-b border-slate-200 bg-slate-50 flex-shrink-0">
          <ScrollText className="w-4 h-4 text-blue-600 flex-shrink-0" />
          <span className="text-xs font-semibold text-slate-700 flex-1 truncate">
            {protocolTitle || "Protocol"}
          </span>

          <button
            onClick={() => setEditing((v) => !v)}
            className="flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-700 bg-white border border-slate-200 rounded px-2 py-1 transition-colors"
          >
            {editing ? (
              <><Eye className="w-3 h-3" /> Review</>
            ) : (
              <><Pencil className="w-3 h-3" /> Edit</>
            )}
          </button>

          <div className="h-4 w-px bg-slate-200" />

          <button
            onClick={async () => {
              await copyToClipboard(workingText);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="p-1 text-slate-400 hover:text-slate-600 transition-colors"
            title="Copy to clipboard"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => exportToDocx(workingText, protocolTitle)}
            className="p-1 text-slate-400 hover:text-slate-600 transition-colors"
            title="Export as Word"
          >
            <FileText className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => exportToPdf(workingText, protocolTitle)}
            className="p-1 text-slate-400 hover:text-slate-600 transition-colors"
            title="Export as PDF"
          >
            <FileDown className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-px bg-slate-200" />

          <button
            onClick={() => setPanelOpen(false)}
            className="p-1 text-slate-400 hover:text-slate-600 transition-colors"
            title="Collapse panel"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Editor / Review area */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {editing ? (
            <textarea
              value={workingText}
              onChange={(e) => updateWorkingText(e.target.value)}
              className="w-full h-full px-4 py-4 font-mono text-xs leading-relaxed text-slate-700 border-0 focus:outline-none focus:ring-0 resize-none"
            />
          ) : (
            <div className="px-4 py-4 prose prose-sm prose-slate max-w-none text-[13px] leading-relaxed">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {plainToMarkdown(workingText)}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {/* Notes section */}
        {notes.length > 0 && (
          <div className="border-t border-slate-200 flex-shrink-0 max-h-[35vh] overflow-y-auto">
            <div className="px-3 py-2 bg-slate-50 border-b border-slate-100 sticky top-0">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                Notes ({notes.filter((n) => !n.inserted).length} pending)
              </span>
            </div>
            <div className="divide-y divide-slate-100">
              {notes.map((note) => (
                <div
                  key={note.id}
                  className={`px-3 py-2.5 ${note.inserted ? "opacity-40" : ""}`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${
                        SOURCE_COLORS[note.source]
                      }`}
                    >
                      {SOURCE_LABELS[note.source]}
                    </span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed line-clamp-3">
                    {note.content}
                  </p>
                  {!note.inserted && (
                    <div className="flex gap-2 mt-1.5">
                      <button
                        onClick={() => insertNote(note.id)}
                        className="flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-800 transition-colors"
                      >
                        <Plus className="w-3 h-3" /> Insert
                      </button>
                      <button
                        onClick={() => removeNote(note.id)}
                        className="flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" /> Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
