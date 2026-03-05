"use client";

import React, { useState, useEffect } from "react";
import {
  Copy,
  Check,
  FileText,
  FileDown,
  Printer,
  MessageSquare,
  X,
  FileSearch,
  Beaker,
  Stethoscope,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import { ReportChatPanel } from "@/components/report/ReportChatPanel";
import { exportToDocx, exportToPdf, copyToClipboard } from "@/lib/export";
import { buildAnalysisReport, buildDiagnosisReport } from "@/lib/report-builder";
import type { ReportData } from "@/types/report";

export default function ReportPage() {
  const [reportMarkdown, setReportMarkdown] = useState<string | null>(null);
  const [reportTitle, setReportTitle] = useState("Report");
  const [copied, setCopied] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    // Prefer chat-edited markdown if available (survives refresh)
    const edited = sessionStorage.getItem("fmp:reportMarkdown");
    const raw = sessionStorage.getItem("fmp:reportData");

    if (edited && raw) {
      try {
        const data: ReportData = JSON.parse(raw);
        setReportTitle(data.protocolTitle || "Report");
        setReportMarkdown(edited);
        return;
      } catch { /* fall through */ }
    }

    if (!raw) return;

    try {
      const data: ReportData = JSON.parse(raw);
      if (data.source === "analysis") {
        setReportTitle(data.protocolTitle || "Protocol Analysis Report");
        setReportMarkdown(buildAnalysisReport(data));
      } else if (data.source === "diagnosis") {
        setReportTitle(data.protocolTitle || "Experiment Report");
        setReportMarkdown(buildDiagnosisReport(data));
      }
    } catch {
      // Invalid data
    }
  }, []);

  const handleCopy = async () => {
    if (!reportMarkdown) return;
    await copyToClipboard(reportMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Empty state
  if (reportMarkdown === null) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md px-6">
          <FileSearch className="w-12 h-12 text-slate-300 mx-auto" />
          <h1 className="text-xl font-bold text-slate-900">No report data found</h1>
          <p className="text-slate-500 text-sm">
            Generate a report from the analysis or diagnosis results first.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Link href="/">
              <Button variant="secondary" size="sm">
                <Beaker className="w-3.5 h-3.5" />
                Fix My Protocol
              </Button>
            </Link>
            <Link href="/how-did-it-go">
              <Button variant="secondary" size="sm">
                <Stethoscope className="w-3.5 h-3.5" />
                How Did It Go?
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-50">
      {/* Toolbar */}
      <div className="no-print border-b border-slate-200 bg-white px-4 py-2 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <Beaker className="w-3.5 h-3.5" />
              Home
            </Button>
          </Link>
          <span className="text-sm font-medium text-slate-700 truncate max-w-[300px]">
            {reportTitle}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={handleCopy}>
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied" : "Copy"}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => exportToDocx(reportMarkdown, reportTitle)}
          >
            <FileText className="w-3.5 h-3.5" />
            Word
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => exportToPdf(reportMarkdown, reportTitle)}
          >
            <FileDown className="w-3.5 h-3.5" />
            PDF
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="w-3.5 h-3.5" />
            Print
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setChatOpen(!chatOpen)}
            className="lg:hidden"
          >
            <MessageSquare className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-[1fr_380px]">
        {/* Report document */}
        <div className="report-document overflow-y-auto">
          <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
              {/* Document header bar */}
              <div className="px-8 py-3 border-b border-slate-100 bg-slate-50 flex items-center gap-2 no-print">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-slate-300" />
                  <div className="w-3 h-3 rounded-full bg-slate-300" />
                  <div className="w-3 h-3 rounded-full bg-slate-300" />
                </div>
                <span className="text-xs text-slate-400 ml-2 font-medium tracking-wide uppercase">
                  Full Report
                </span>
              </div>

              {/* Document body */}
              <div className="px-10 py-10 font-serif text-[15px] leading-8 text-slate-700">
                <MarkdownRenderer markdown={reportMarkdown} />
              </div>
            </div>
          </div>
        </div>

        {/* Chat sidebar — desktop: always visible, mobile: slide-over */}
        <div
          className={`
            no-print border-l border-slate-200 bg-white
            ${chatOpen ? "fixed inset-0 z-50 lg:relative lg:inset-auto" : "hidden lg:flex lg:flex-col"}
          `}
        >
          {/* Mobile close button */}
          {chatOpen && (
            <div className="lg:hidden absolute top-2 right-2 z-10">
              <button
                onClick={() => setChatOpen(false)}
                className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
          <div className="flex flex-col h-full">
            <ReportChatPanel
              reportMarkdown={reportMarkdown}
              reportTitle={reportTitle}
              onReportUpdate={(newMarkdown) => {
                setReportMarkdown(newMarkdown);
                // Update sessionStorage so refresh preserves edits
                const raw = sessionStorage.getItem("fmp:reportData");
                if (raw) {
                  try {
                    const data = JSON.parse(raw);
                    if (data.source === "analysis") {
                      data.improvedProtocol = newMarkdown;
                    } else if (data.source === "diagnosis") {
                      data.updatedProtocol = newMarkdown;
                    }
                    // Don't update sessionStorage with the full markdown —
                    // the report builder would rebuild it. Instead just keep
                    // the markdown as a separate key for persistence.
                  } catch { /* ignore */ }
                }
                sessionStorage.setItem("fmp:reportMarkdown", newMarkdown);
              }}
            />
          </div>
        </div>
      </div>

      {/* Mobile FAB to toggle chat */}
      {!chatOpen && (
        <button
          onClick={() => setChatOpen(true)}
          className="no-print lg:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full bg-blue-600 text-white shadow-lg flex items-center justify-center hover:bg-blue-700 transition-colors z-40"
        >
          <MessageSquare className="w-6 h-6" />
        </button>
      )}
    </div>
  );
}
