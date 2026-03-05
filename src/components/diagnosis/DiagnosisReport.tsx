"use client";

import React, { useState, useMemo } from "react";
import {
  Copy,
  Check,
  FileDown,
  Printer,
  Mail,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MarkdownRenderer } from "@/components/ui/MarkdownRenderer";
import { exportToDocx, exportToPdf, exportDiagnosisReport, copyToClipboard } from "@/lib/export";
import { buildDiagnosisReport } from "@/lib/report-builder";
import type { DataFile, DataInterpretation, DiagnosedProblem, PossibleSolution } from "@/types/diagnosis";

interface DiagnosisReportProps {
  protocolTitle: string;
  experimentSummary: string;
  dataFiles: DataFile[];
  dataInterpretations: DataInterpretation[] | null;
  diagnosedProblems: DiagnosedProblem[] | null;
  possibleSolutions: PossibleSolution[] | null;
  updatedProtocol: string | null;
}

export function DiagnosisReport({
  protocolTitle,
  experimentSummary,
  dataFiles,
  dataInterpretations,
  diagnosedProblems,
  possibleSolutions,
  updatedProtocol,
}: DiagnosisReportProps) {
  const [copied, setCopied] = useState(false);

  const reportMarkdown = useMemo(() => {
    return buildDiagnosisReport({
      source: "diagnosis",
      protocolTitle,
      experimentSummary,
      dataInterpretations: dataInterpretations ?? [],
      diagnosedProblems: diagnosedProblems ?? [],
      possibleSolutions: possibleSolutions ?? [],
      updatedProtocol: updatedProtocol ?? "",
    });
  }, [protocolTitle, experimentSummary, dataInterpretations, diagnosedProblems, possibleSolutions, updatedProtocol]);

  const handleCopy = async () => {
    await copyToClipboard(reportMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEmail = () => {
    const subject = encodeURIComponent(`Experiment Report: ${protocolTitle}`);
    const body = encodeURIComponent(reportMarkdown);
    window.open(`mailto:?subject=${subject}&body=${body}`, "_self");
  };

  const handleDownloadDocx = () => {
    exportDiagnosisReport({
      protocolTitle,
      experimentSummary,
      dataInterpretations: dataInterpretations ?? undefined,
      diagnosedProblems: diagnosedProblems ?? undefined,
      possibleSolutions: possibleSolutions ?? undefined,
      updatedProtocol: updatedProtocol ?? undefined,
    });
  };

  const severityColor = (s: string) =>
    s === "high" ? "text-red-600" : s === "medium" ? "text-amber-600" : "text-blue-600";

  return (
    <div className="space-y-4">
      {/* Sharing toolbar */}
      <Card>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Experiment Report</h3>
            <p className="text-xs text-slate-500 mt-0.5">Download, share, or print your full report</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="primary" size="sm" onClick={handleDownloadDocx}>
              <Download className="w-3.5 h-3.5" />
              Word
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => exportToPdf(reportMarkdown, protocolTitle)}
            >
              <FileDown className="w-3.5 h-3.5" />
              PDF
            </Button>
            <Button variant="secondary" size="sm" onClick={handleCopy}>
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button variant="secondary" size="sm" onClick={handleEmail}>
              <Mail className="w-3.5 h-3.5" />
              Email
            </Button>
            <Button variant="secondary" size="sm" onClick={() => window.print()}>
              <Printer className="w-3.5 h-3.5" />
              Print
            </Button>
          </div>
        </div>
      </Card>

      {/* Report document */}
      <div className="report-document bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        {/* Header bar */}
        <div className="px-8 py-3 border-b border-slate-100 bg-slate-50 flex items-center gap-2 no-print">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-slate-300" />
            <div className="w-3 h-3 rounded-full bg-slate-300" />
            <div className="w-3 h-3 rounded-full bg-slate-300" />
          </div>
          <span className="text-xs text-slate-400 ml-2 font-medium tracking-wide uppercase">
            Experiment Report
          </span>
        </div>

        {/* Report body */}
        <div className="px-10 py-8 font-serif text-[15px] leading-7 text-slate-700 space-y-6">
          {/* Title */}
          <div className="border-b border-slate-200 pb-3">
            <h1 className="text-xl font-bold text-slate-900 font-sans">
              {protocolTitle}
            </h1>
            <p className="text-xs text-slate-400 mt-1 font-sans">
              {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>

          {/* Summary */}
          {experimentSummary && (
            <section>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2 font-sans">Summary</h2>
              <p className="text-sm">{experimentSummary}</p>
            </section>
          )}

          {/* Data — one line per file */}
          {dataInterpretations && dataInterpretations.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2 font-sans">Data</h2>
              {dataInterpretations.map((di, i) => (
                <p key={i} className="text-sm mb-1">
                  <strong>{di.file}:</strong> {di.summary}
                  {di.concerns.length > 0 && <> — <span className="text-amber-700">{di.concerns[0]}</span></>}
                </p>
              ))}
            </section>
          )}

          {/* Problems — title + one-line cause */}
          {diagnosedProblems && diagnosedProblems.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2 font-sans">Problems</h2>
              {diagnosedProblems.map((prob, i) => (
                <p key={i} className="text-sm mb-1">
                  <span className={`font-semibold ${severityColor(prob.severity)}`}>[{prob.severity.charAt(0).toUpperCase() + prob.severity.slice(1)}]</span>{" "}
                  <strong>{prob.title}</strong> — {prob.likelyCause}
                </p>
              ))}
            </section>
          )}

          {/* Solutions — problem + top fix */}
          {possibleSolutions && possibleSolutions.length > 0 && (
            <section>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2 font-sans">Solutions</h2>
              {possibleSolutions.map((sol, i) => (
                <p key={i} className="text-sm mb-1">
                  <strong>{sol.problem}:</strong> {sol.solutions[0]}
                  {sol.protocolChanges && <> <span className="italic text-amber-700">({sol.protocolChanges})</span></>}
                </p>
              ))}
            </section>
          )}

          {/* Updated Protocol */}
          {updatedProtocol && (
            <section>
              <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2 font-sans">Updated Protocol</h2>
              <MarkdownRenderer markdown={updatedProtocol} />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
