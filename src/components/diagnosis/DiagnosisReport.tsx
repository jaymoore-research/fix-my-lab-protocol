"use client";

import React, { useState, useMemo } from "react";
import {
  Copy,
  Check,
  FileText,
  FileDown,
  Printer,
  Mail,
  Download,
  BarChart3,
  AlertTriangle,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
        <div className="px-10 py-10 font-serif text-[15px] leading-8 text-slate-700 space-y-8">
          {/* Title */}
          <div className="border-b border-slate-200 pb-4">
            <h1 className="text-xl font-bold text-slate-900 font-sans">
              Experiment Report: {protocolTitle}
            </h1>
            <p className="text-xs text-slate-400 mt-1 font-sans">
              Generated {new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
            </p>
          </div>

          {/* Summary */}
          {experimentSummary && (
            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3 font-sans">Summary</h2>
              <p className="leading-7">{experimentSummary}</p>
            </section>
          )}

          {/* Quick stats */}
          {(diagnosedProblems?.length || 0) > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3 font-sans">Key Findings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {["high", "medium", "low"].map((sev) => {
                  const count = diagnosedProblems?.filter((p) => p.severity === sev).length || 0;
                  if (count === 0) return null;
                  return (
                    <div key={sev} className="border border-slate-200 rounded-lg p-3 text-center">
                      <p className={`text-2xl font-bold ${severityColor(sev)}`}>{count}</p>
                      <p className="text-xs text-slate-500 capitalize">{sev} severity</p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Data overview — inline mini bar charts for tables */}
          {dataFiles.some((f) => f.type === "table") && (
            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3 font-sans flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Data Overview
              </h2>
              {dataFiles
                .filter((f) => f.type === "table")
                .map((file, fi) => {
                  const lines = file.content.trim().split("\n").filter((l) => l.trim());
                  if (lines.length < 2) return null;
                  const delim = lines[0].includes("\t") ? "\t" : ",";
                  const headers = lines[0].split(delim).map((h) => h.trim().replace(/^"|"$/g, ""));
                  const rows = lines.slice(1).map((l) => l.split(delim).map((c) => c.trim().replace(/^"|"$/g, "")));

                  return (
                    <div key={fi} className="my-4 overflow-x-auto">
                      <p className="text-xs font-semibold text-slate-600 mb-2">{file.name}</p>
                      <table className="w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
                        <thead className="bg-slate-50 border-b border-slate-200">
                          <tr>
                            {headers.map((h, hi) => (
                              <th key={hi} className="px-3 py-2 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {rows.slice(0, 20).map((row, ri) => (
                            <tr key={ri} className={ri % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
                              {row.map((cell, ci) => (
                                <td key={ci} className="px-3 py-1.5 text-slate-600 border-b border-slate-100">
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {rows.length > 20 && (
                        <p className="text-xs text-slate-400 mt-1">Showing first 20 of {rows.length} rows</p>
                      )}
                    </div>
                  );
                })}
            </section>
          )}

          {/* Image data */}
          {dataFiles.some((f) => f.type === "image") && (
            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3 font-sans">Data Images</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {dataFiles
                  .filter((f) => f.type === "image")
                  .map((f, i) => (
                    <div key={i}>
                      <p className="text-xs font-medium text-slate-600 mb-1">{f.name}</p>
                      <img src={f.content} alt={f.name} className="w-full rounded-lg border border-slate-200" />
                    </div>
                  ))}
              </div>
            </section>
          )}

          {/* Problems */}
          {diagnosedProblems && diagnosedProblems.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3 font-sans flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Evaluation
              </h2>
              {diagnosedProblems.map((prob, i) => (
                <div key={i} className="mb-4 pl-4 border-l-2 border-slate-200">
                  <p className="font-semibold text-slate-800 font-sans text-sm">
                    <span className={`${severityColor(prob.severity)} mr-1`}>[{prob.severity.charAt(0).toUpperCase() + prob.severity.slice(1)}]</span>
                    {prob.title}
                    {prob.relatedProtocolStep && <span className="text-slate-400 font-normal"> (Step {prob.relatedProtocolStep})</span>}
                  </p>
                  <p className="text-sm mt-1"><strong>Evidence:</strong> {prob.evidence}</p>
                  <p className="text-sm"><strong>Likely cause:</strong> {prob.likelyCause}</p>
                </div>
              ))}
            </section>
          )}

          {/* Solutions */}
          {possibleSolutions && possibleSolutions.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3 font-sans flex items-center gap-2">
                <Lightbulb className="w-4 h-4" />
                Solutions
              </h2>
              {possibleSolutions.map((sol, i) => (
                <div key={i} className="mb-4">
                  <p className="font-semibold text-slate-800 font-sans text-sm">{sol.problem}</p>
                  <ul className="list-disc ml-5 mt-1 space-y-0.5 text-sm">
                    {sol.solutions.map((s, j) => (
                      <li key={j}>{s}</li>
                    ))}
                  </ul>
                  {sol.protocolChanges && (
                    <p className="text-sm mt-1 italic text-amber-700">
                      <strong>Protocol change:</strong> {sol.protocolChanges}
                    </p>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* Updated Protocol */}
          {updatedProtocol && (
            <section>
              <h2 className="text-lg font-semibold text-slate-800 mb-3 font-sans">Updated Protocol</h2>
              <MarkdownRenderer markdown={updatedProtocol} />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
