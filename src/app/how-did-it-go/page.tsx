"use client";

import React, { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  Loader2,
  Beaker,
  FileText,
  FileSearch,
  ImagePlus,
  AlertTriangle,
  CheckCircle,
  Lightbulb,
  Stethoscope,
  ArrowRight,
  X,
  LogOut,
  Camera,
  Download,
  ChevronDown,
  ChevronRight,
  Wand2,
  Mail,
  Copy,
  Check,
  ScrollText,
} from "lucide-react";
import Link from "next/link";
import { exportDiagnosisReport } from "@/lib/export";
import type { DiagnosisReportData } from "@/types/report";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AnnotatedProtocol } from "@/components/results/AnnotatedProtocol";
import { ChatPanel } from "@/components/diagnosis/ChatPanel";
import { DataPlots } from "@/components/diagnosis/DataPlots";
import { HeroCanvas } from "@/components/HeroCanvas";
import type { ProtocolIssue } from "@/types/analysis";
import type {
  DataFile,
  DataInterpretation,
  DiagnosedProblem,
  PossibleSolution,
} from "@/types/diagnosis";
import {
  TEST_DIAGNOSIS_PROTOCOL_TEXT,
  TEST_DIAGNOSIS_EXPERIMENT_SUMMARY,
  TEST_DIAGNOSIS_DATA_FILES,
  TEST_DIAGNOSIS_DATA_INTERPRETATIONS,
  TEST_DIAGNOSIS_PROBLEMS,
  TEST_DIAGNOSIS_SOLUTIONS,
  TEST_DIAGNOSIS_UPDATED_PROTOCOL,
  TEST_DIAGNOSIS_FOLLOW_UP_QUESTIONS,
} from "@/lib/test-diagnosis";

type PageState = "input" | "uploading" | "diagnosing" | "results" | "error";

/* ── Problem-to-solution matching ─────────────────────────── */

function matchSolutions(
  problems: DiagnosedProblem[],
  solutions: PossibleSolution[]
): { matched: Map<number, PossibleSolution>; unmatched: PossibleSolution[] } {
  const remaining = [...solutions];
  const matched = new Map<number, PossibleSolution>();

  for (let i = 0; i < problems.length; i++) {
    const title = problems[i].title.toLowerCase();
    const idx = remaining.findIndex((s) => {
      const sp = s.problem.toLowerCase();
      // Direct contains-check
      if (sp === title || sp.includes(title) || title.includes(sp)) return true;
      // Word-overlap fallback
      const titleWords = new Set(title.split(/\s+/).filter((w) => w.length > 3));
      const solWords = new Set(sp.split(/\s+/).filter((w) => w.length > 3));
      const overlap = [...titleWords].filter((w) => solWords.has(w)).length;
      return overlap >= Math.min(titleWords.size, solWords.size) * 0.5;
    });
    if (idx !== -1) {
      matched.set(i, remaining.splice(idx, 1)[0]);
    }
  }

  return { matched, unmatched: remaining };
}

/* ── Sign-in gate ─────────────────────────────────────────── */

function SignInGate() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-amber-50/30 to-slate-50 flex items-center justify-center">
      <div className="max-w-md mx-auto px-6 text-center space-y-6">
        <div className="w-14 h-14 rounded-xl bg-amber-600 flex items-center justify-center mx-auto">
          <Stethoscope className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Sign in to continue</h1>
        <p className="text-slate-600">
          <Link href="/" className="text-blue-600 hover:underline">
            Sign in on the main page
          </Link>{" "}
          to use How Did It Go?
        </p>
      </div>
    </div>
  );
}

/* ── Main page ────────────────────────────────────────────── */

export default function HowDidItGo() {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const [pageState, setPageState] = useState<PageState>("input");

  // Input state
  const [protocolText, setProtocolText] = useState("");
  const [protocolFileName, setProtocolFileName] = useState<string | null>(null);
  const [skillText, setSkillText] = useState("");
  const [skillOpen, setSkillOpen] = useState(false);
  const [experimentSummary, setExperimentSummary] = useState("");
  const [dataFiles, setDataFiles] = useState<DataFile[]>([]);
  const [dataFileNames, setDataFileNames] = useState<string[]>([]);
  const [uploadingProtocol, setUploadingProtocol] = useState(false);
  const [uploadingData, setUploadingData] = useState(false);

  // Results state
  const [dataInterpretations, setDataInterpretations] = useState<DataInterpretation[] | null>(null);
  const [diagnosedProblems, setDiagnosedProblems] = useState<DiagnosedProblem[] | null>(null);
  const [possibleSolutions, setPossibleSolutions] = useState<PossibleSolution[] | null>(null);
  const [updatedProtocol, setUpdatedProtocol] = useState<string | null>(null);
  const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([]);
  const [reviewedProtocolText, setReviewedProtocolText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Load protocol from main page if available
  useEffect(() => {
    const saved = sessionStorage.getItem("fmp:protocolText");
    if (saved && !protocolText) {
      setProtocolText(saved);
      const name = sessionStorage.getItem("fmp:protocolFileName");
      if (name) setProtocolFileName(name);
      const skill = sessionStorage.getItem("fmp:skillText");
      if (skill) { setSkillText(skill); setSkillOpen(true); }
      sessionStorage.removeItem("fmp:protocolText");
      sessionStorage.removeItem("fmp:protocolFileName");
      sessionStorage.removeItem("fmp:skillText");
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Build a summary for the chat context
  const diagnosisSummary = [
    ...(diagnosedProblems || []).map(
      (p) => `[${p.severity}] ${p.title}: ${p.evidence} — likely cause: ${p.likelyCause}`
    ),
    ...(possibleSolutions || []).map(
      (s) => `Solutions for "${s.problem}": ${s.solutions.join("; ")}`
    ),
  ].join("\n");

  // Protocol upload (reuses /api/upload)
  const onProtocolDrop = useCallback(async (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploadingProtocol(true);
    setProtocolFileName(file.name);
    setError(null);

    try {
      let processedFile = file;
      if (file.type.startsWith("image/")) {
        processedFile = await normalizeImage(file);
      }

      const formData = new FormData();
      formData.append("file", processedFile);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to parse protocol");
      setProtocolText(data.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingProtocol(false);
    }
  }, []);

  // Data files upload (multi-file)
  const onDataDrop = useCallback(async (acceptedFiles: File[]) => {
    if (!acceptedFiles.length) return;

    setUploadingData(true);
    setError(null);

    try {
      const formData = new FormData();
      for (const file of acceptedFiles) {
        formData.append("files", file);
      }

      const res = await fetch("/api/upload-data", { method: "POST", body: formData });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to parse data files");

      setDataFiles((prev) => [...prev, ...data.files]);
      setDataFileNames((prev) => [...prev, ...acceptedFiles.map((f) => f.name)]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingData(false);
    }
  }, []);

  const normalizeImage = (file: File): Promise<File> =>
    new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const MAX = 2048;
        let { naturalWidth: w, naturalHeight: h } = img;
        if (w > MAX || h > MAX) {
          if (w > h) { h = Math.round((h * MAX) / w); w = MAX; }
          else       { w = Math.round((w * MAX) / h); h = MAX; }
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        canvas.toBlob(
          (blob) => resolve(blob ? new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" }) : file),
          "image/jpeg",
          0.9
        );
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });

  const protocolDropzone = useDropzone({
    onDrop: onProtocolDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      "text/plain": [".txt"],
      "image/*": [".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"],
    },
    maxFiles: 1,
    maxSize: 20 * 1024 * 1024,
  });

  const dataDropzone = useDropzone({
    onDrop: onDataDrop,
    accept: {
      "text/csv": [".csv"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
      "application/pdf": [".pdf"],
      "image/*": [".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".gif", ".tif", ".tiff", ".bmp", ".svg"],
      "text/plain": [".txt", ".tsv", ".log", ".dx", ".jdx", ".fasta", ".fastq", ".fcs"],
      "application/xml": [".xml", ".fsa"],
      "application/octet-stream": [".ab1", ".scf", ".srf", ".cel", ".bam", ".sam", ".vcf", ".bed", ".gff"],
    },
    maxSize: 20 * 1024 * 1024,
  });

  const removeDataFile = (index: number) => {
    setDataFiles((prev) => prev.filter((_, i) => i !== index));
    setDataFileNames((prev) => prev.filter((_, i) => i !== index));
  };

  const canDiagnose = protocolText.trim();

  const runDiagnosis = async () => {
    if (!canDiagnose) return;

    setPageState("diagnosing");
    setError(null);
    setDataInterpretations(null);
    setDiagnosedProblems(null);
    setPossibleSolutions(null);
    setUpdatedProtocol(null);
    setFollowUpQuestions([]);

    try {
      const res = await fetch("/api/how-did-it-go/diagnose", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          protocolText,
          experimentSummary,
          dataFiles,
          skillText: skillText || undefined,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: "Diagnosis failed" }));
        throw new Error(errData.error || "Diagnosis failed");
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let firstReceived = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop()!;

        for (const line of lines) {
          try {
            const obj = JSON.parse(line.trim());
            if (!firstReceived) {
              firstReceived = true;
              setPageState("results");
            }
            switch (obj.type) {
              case "dataInterpretation":
                setDataInterpretations(obj.data);
                break;
              case "diagnosedProblems":
                setDiagnosedProblems(obj.data);
                break;
              case "possibleSolutions":
                setPossibleSolutions(obj.data);
                break;
              case "updatedProtocol":
                setUpdatedProtocol(obj.data);
                break;
              case "followUpQuestions":
                setFollowUpQuestions(obj.data);
                break;
            }
          } catch {
            // skip incomplete lines
          }
        }
      }

      // Flush remaining
      if (buffer.trim()) {
        try {
          const obj = JSON.parse(buffer.trim());
          if (obj.type === "updatedProtocol") setUpdatedProtocol(obj.data);
          if (obj.type === "followUpQuestions") setFollowUpQuestions(obj.data);
        } catch { /* ignore */ }
      }

      if (!firstReceived) {
        throw new Error("No diagnosis data received");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Diagnosis failed");
      setPageState("error");
    }
  };

  const reset = () => {
    setPageState("input");
    setProtocolText("");
    setProtocolFileName(null);
    setSkillText("");
    setSkillOpen(false);
    setExperimentSummary("");
    setDataFiles([]);
    setDataFileNames([]);
    setDataInterpretations(null);
    setDiagnosedProblems(null);
    setPossibleSolutions(null);
    setUpdatedProtocol(null);
    setFollowUpQuestions([]);
    setReviewedProtocolText(null);
    setError(null);
  };

  const [copied, setCopied] = useState(false);
  const reportTitle = protocolFileName?.replace(/\.[^.]+$/, "") || "Experiment";

  const buildPlainTextReport = () => {
    const sections: string[] = [];
    sections.push(`EXPERIMENT REPORT: ${reportTitle}`);
    sections.push(`Generated: ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}`);
    sections.push("");
    if (experimentSummary) {
      sections.push("## What Happened");
      sections.push(experimentSummary);
      sections.push("");
    }
    if (dataInterpretations?.length) {
      sections.push("## Data Review");
      for (const di of dataInterpretations) {
        sections.push(`${di.file}: ${di.summary}`);
        if (di.concerns.length) di.concerns.forEach((c) => sections.push(`  - ${c}`));
        sections.push("");
      }
    }
    if (diagnosedProblems?.length) {
      sections.push("## Diagnosed Problems");
      for (const p of diagnosedProblems) {
        sections.push(`[${p.severity.toUpperCase()}] ${p.title}${p.relatedProtocolStep ? ` (Step ${p.relatedProtocolStep})` : ""}`);
        sections.push(`  Evidence: ${p.evidence}`);
        sections.push(`  Likely cause: ${p.likelyCause}`);
        sections.push("");
      }
    }
    if (possibleSolutions?.length) {
      sections.push("## Solutions");
      for (const s of possibleSolutions) {
        sections.push(`${s.problem}:`);
        s.solutions.forEach((sol) => sections.push(`  - ${sol}`));
        if (s.protocolChanges) sections.push(`  Protocol change: ${s.protocolChanges}`);
        sections.push("");
      }
    }
    const finalProtocol = reviewedProtocolText ?? updatedProtocol;
    if (finalProtocol) {
      sections.push("## Updated Protocol");
      sections.push(finalProtocol);
    }
    return sections.join("\n");
  };

  const handleCopyReport = async () => {
    await navigator.clipboard.writeText(buildPlainTextReport());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEmailReport = () => {
    const subject = encodeURIComponent(`Experiment Report: ${reportTitle}`);
    const body = encodeURIComponent(buildPlainTextReport());
    window.open(`mailto:?subject=${subject}&body=${body}`, "_self");
  };

  const handleDownloadReport = () => {
    exportDiagnosisReport({
      protocolTitle: reportTitle,
      experimentSummary,
      dataInterpretations: dataInterpretations ?? undefined,
      diagnosedProblems: diagnosedProblems ?? undefined,
      possibleSolutions: possibleSolutions ?? undefined,
      updatedProtocol: reviewedProtocolText ?? updatedProtocol ?? undefined,
    });
  };

  // Skeleton
  function SectionSkeleton({ rows = 3 }: { rows?: number }) {
    return (
      <div className="space-y-3 animate-pulse">
        {Array.from({ length: rows }).map((_, i) => (
          <Card key={i}>
            <div className="space-y-2">
              <div className="h-3 bg-slate-200 rounded w-3/4" />
              <div className="h-3 bg-slate-100 rounded w-1/2" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  // Auth
  if (sessionStatus === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-amber-50/30 to-slate-50">
        <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
      </div>
    );
  }
  if (!session) return <SignInGate />;

  const severityBadge = (severity: string) => {
    switch (severity) {
      case "high": return <Badge variant="error">High</Badge>;
      case "medium": return <Badge variant="warning">Medium</Badge>;
      case "low": return <Badge variant="info">Low</Badge>;
      default: return <Badge variant="info">{severity}</Badge>;
    }
  };

  // Sort problems by severity for display
  const severityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
  const sortedProblems = diagnosedProblems
    ? [...diagnosedProblems].sort((a, b) => (severityOrder[a.severity] ?? 3) - (severityOrder[b.severity] ?? 3))
    : null;

  // Match solutions to problems
  const { matched: solutionMap, unmatched: unmatchedSolutions } =
    sortedProblems && possibleSolutions
      ? matchSolutions(sortedProblems, possibleSolutions)
      : { matched: new Map<number, PossibleSolution>(), unmatched: possibleSolutions ?? [] };

  return (
    <div className="min-h-screen">
      <HeroCanvas />
      <div className="relative z-10">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-600 flex items-center justify-center">
              <Stethoscope className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">How Did It Go?</h1>
              <p className="text-xs text-slate-500">Post-experiment troubleshooting</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="secondary" size="sm">
                <Beaker className="w-3.5 h-3.5" />
                Fix Protocol
              </Button>
            </Link>
            {pageState === "results" && (
              <Button variant="secondary" size="sm" onClick={reset}>
                New Diagnosis
              </Button>
            )}
            <span className="text-xs text-slate-500 hidden sm:inline">{session.user?.email}</span>
            <Button variant="ghost" size="sm" onClick={() => signOut()}>
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* ── INPUT STATE ────────────────────────────────────── */}
        {(pageState === "input" || pageState === "uploading") && (
          <div className="max-w-3xl mx-auto space-y-8">
            {/* Hero */}
            <div className="text-center space-y-3 py-8">
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
                How Did It Go?
              </h2>
              <p className="text-slate-600 text-lg max-w-xl mx-auto">
                Share your protocol, data, and what happened. I&apos;ll help figure out
                what went wrong and how to fix it.
              </p>
              <div className="pt-2">
                <Button
                  variant="secondary"
                  size="sm"
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setProtocolText(TEST_DIAGNOSIS_PROTOCOL_TEXT);
                    setProtocolFileName("Arifs_RNAextraction_protocol.docx");
                    setExperimentSummary(TEST_DIAGNOSIS_EXPERIMENT_SUMMARY);
                    setDataFiles(TEST_DIAGNOSIS_DATA_FILES);
                    setDataFileNames(TEST_DIAGNOSIS_DATA_FILES.map((f) => f.name));
                    setDataInterpretations(TEST_DIAGNOSIS_DATA_INTERPRETATIONS);
                    setDiagnosedProblems(TEST_DIAGNOSIS_PROBLEMS);
                    setPossibleSolutions(TEST_DIAGNOSIS_SOLUTIONS);
                    setUpdatedProtocol(TEST_DIAGNOSIS_UPDATED_PROTOCOL);
                    setFollowUpQuestions(TEST_DIAGNOSIS_FOLLOW_UP_QUESTIONS);
                    setPageState("results");
                  }}
                >
                  <Beaker className="w-3.5 h-3.5" />
                  Test: RNA Extraction NanoDrop
                </Button>
              </div>
            </div>

            {/* Single input card with divide-y */}
            <Card>
              <div className="divide-y divide-slate-200">
                {/* Protocol */}
                <div className="p-5 space-y-3">
                  <label className="text-sm font-medium text-slate-700">Protocol you followed</label>

                  {protocolText ? (
                    <div className="flex items-center justify-between bg-slate-50 rounded-lg px-3 py-2">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-slate-700">
                          {protocolFileName || "Protocol loaded"} ({protocolText.length.toLocaleString()} chars)
                        </span>
                      </div>
                      <button
                        onClick={() => { setProtocolText(""); setProtocolFileName(null); }}
                        className="text-slate-400 hover:text-slate-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div
                        {...protocolDropzone.getRootProps()}
                        className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                          protocolDropzone.isDragActive
                            ? "border-amber-500 bg-amber-50"
                            : "border-slate-300 hover:border-amber-400 hover:bg-slate-50"
                        }`}
                      >
                        <input {...protocolDropzone.getInputProps()} />
                        {uploadingProtocol ? (
                          <div className="flex flex-col items-center gap-2">
                            <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
                            <p className="text-sm text-slate-600">Extracting protocol...</p>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center gap-2">
                            <div className="flex items-center gap-2">
                              <Upload className="w-8 h-8 text-slate-400" />
                              <Camera className="w-6 h-6 text-slate-300" />
                            </div>
                            <p className="text-sm font-medium text-slate-700">
                              Drop protocol file or photo
                            </p>
                            <p className="text-xs text-slate-500">PDF, Word, Text, or photo</p>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex-1 h-px bg-slate-200" />
                        <span className="text-xs text-slate-400">or paste</span>
                        <div className="flex-1 h-px bg-slate-200" />
                      </div>
                      <textarea
                        value={protocolText}
                        onChange={(e) => setProtocolText(e.target.value)}
                        placeholder="Paste your protocol here..."
                        className="w-full h-32 p-3 rounded-lg border border-slate-200 text-sm font-mono text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent resize-y"
                      />
                    </>
                  )}
                </div>

                {/* Raw data */}
                <div className="p-5 space-y-3">
                  <label className="text-sm font-medium text-slate-700">
                    Raw data <span className="font-normal text-slate-400">(optional)</span>
                  </label>

                  <div
                    {...dataDropzone.getRootProps()}
                    className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                      dataDropzone.isDragActive
                        ? "border-amber-500 bg-amber-50"
                        : "border-slate-300 hover:border-amber-400 hover:bg-slate-50"
                    }`}
                  >
                    <input {...dataDropzone.getInputProps()} />
                    {uploadingData ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
                        <p className="text-sm text-slate-600">Processing data files...</p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2">
                        <ImagePlus className="w-8 h-8 text-slate-400" />
                        <p className="text-sm font-medium text-slate-700">
                          Drop data files — gel photos, qPCR exports, plate reader output, spectra, sequencing traces
                        </p>
                        <p className="text-xs text-slate-500">
                          CSV, Excel, PDF, images, JCAMP-DX, FASTA/FASTQ, AB1 — multiple files OK
                        </p>
                      </div>
                    )}
                  </div>

                  {dataFileNames.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {dataFileNames.map((name, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-1.5 bg-slate-100 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-full"
                        >
                          {dataFiles[i]?.type === "image" ? (
                            <Camera className="w-3 h-3" />
                          ) : (
                            <FileText className="w-3 h-3" />
                          )}
                          {name}
                          <button
                            onClick={() => removeDataFile(i)}
                            className="ml-1 text-slate-400 hover:text-red-500"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {dataFiles.filter((f) => f.type === "image").length > 0 && (
                    <div className="flex gap-3 overflow-x-auto py-2">
                      {dataFiles
                        .filter((f) => f.type === "image")
                        .map((f, i) => (
                          <img
                            key={i}
                            src={f.content}
                            alt={f.name}
                            className="h-24 rounded-lg border border-slate-200"
                          />
                        ))}
                    </div>
                  )}
                </div>

                {/* What happened */}
                <div className="p-5 space-y-3">
                  <label className="text-sm font-medium text-slate-700">
                    What happened? <span className="font-normal text-slate-400">(optional)</span>
                  </label>

                  <textarea
                    value={experimentSummary}
                    onChange={(e) => setExperimentSummary(e.target.value)}
                    placeholder={`Tell me about the experiment. For example:\n\n- "I ran the western blot protocol but got no bands at all"\n- "RNA yield was much lower than expected, only 50ng/uL"\n- "PCR worked but I'm getting extra bands around 300bp"\n- "Everything seemed to work but my positive control failed"`}
                    className="w-full h-40 p-3 rounded-lg border border-slate-200 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent resize-y"
                  />
                </div>
              </div>
            </Card>

            {/* Add Skill (collapsible) */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => setSkillOpen((v) => !v)}
                className="w-full flex items-center gap-2 px-4 py-2.5 text-left text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                {(skillOpen || !!skillText) ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
                <Wand2 className="w-3.5 h-3.5" />
                Add Skill
                {skillText && (
                  <span className="ml-auto text-xs text-slate-400">
                    {skillText.length.toLocaleString()} / 5,000 chars
                  </span>
                )}
              </button>
              {(skillOpen || !!skillText) && (
                <div className="px-4 pb-4 space-y-3 border-t border-slate-100">
                  <p className="text-xs text-slate-500 pt-3">
                    Paste or drop a skill file (.md / .txt) with domain-specific interpretation instructions.
                  </p>
                  <textarea
                    value={skillText}
                    onChange={(e) => setSkillText(e.target.value.slice(0, 5000))}
                    placeholder="Paste skill instructions here..."
                    className="w-full h-28 p-3 rounded-lg border border-slate-200 text-xs font-mono text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent resize-y"
                  />
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-400">
                      {skillText.length.toLocaleString()} / 5,000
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

            {/* Error */}
            {error && (
              <Card>
                <div className="flex items-start gap-3 text-red-700">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <p className="text-sm">{error}</p>
                </div>
              </Card>
            )}

            {/* Submit */}
            <div className="flex justify-center pt-2">
              <Button
                size="lg"
                onClick={runDiagnosis}
                disabled={!canDiagnose}
                className="bg-amber-600 hover:bg-amber-700"
              >
                <Stethoscope className="w-4 h-4" />
                Diagnose My Experiment
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        {/* ── DIAGNOSING STATE ───────────────────────────────── */}
        {pageState === "diagnosing" && (
          <div className="max-w-3xl mx-auto py-20 text-center space-y-6">
            <Loader2 className="w-12 h-12 text-amber-600 animate-spin mx-auto" />
            <div>
              <h2 className="text-xl font-bold text-slate-900">Analysing your experiment...</h2>
              <p className="text-slate-500 mt-1">
                Reviewing protocol, reading data, cross-referencing known issues
              </p>
            </div>
          </div>
        )}

        {/* ── ERROR STATE ────────────────────────────────────── */}
        {pageState === "error" && (
          <div className="max-w-3xl mx-auto py-20 text-center space-y-6">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
            <div>
              <h2 className="text-xl font-bold text-slate-900">Something went wrong</h2>
              <p className="text-red-600 mt-1">{error}</p>
            </div>
            <Button onClick={reset} variant="secondary">
              Try again
            </Button>
          </div>
        )}

        {/* ── RESULTS STATE — Tabs + Chat two-panel ──── */}
        {pageState === "results" && (() => {
          const mappedIssues: ProtocolIssue[] = (diagnosedProblems || []).map((p) => ({
            severity: p.severity === "high" ? "critical" : p.severity === "medium" ? "warning" : "info",
            step: p.relatedProtocolStep ?? undefined,
            description: `${p.title}: ${p.evidence}`,
            suggestion: p.likelyCause,
            excerpt: p.excerpt,
            replacement: p.replacement,
          }));

          return (
          <div className="lg:grid lg:grid-cols-[1fr,400px] lg:gap-6">
            {/* Left: Tabbed content */}
            <div className="min-w-0">
              <Tabs defaultValue="review">
                <TabsList className="flex-wrap">
                  <TabsTrigger value="review">
                    <FileSearch className="w-4 h-4 mr-1.5" />
                    Review
                  </TabsTrigger>
                  <TabsTrigger value="results">
                    <Stethoscope className="w-4 h-4 mr-1.5" />
                    Results
                  </TabsTrigger>
                </TabsList>

                {/* Review — Annotated Protocol + Export */}
                <TabsContent value="review">
                  <div className="space-y-4">
                    {diagnosedProblems === null ? (
                      <SectionSkeleton rows={4} />
                    ) : (
                      <AnnotatedProtocol
                        protocolText={protocolText}
                        improvedText={updatedProtocol || undefined}
                        issues={mappedIssues}
                        optimizations={[]}
                        onWorkingTextChange={setReviewedProtocolText}
                      />
                    )}

                    {/* Export bar for reviewed protocol */}
                    <section className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4">
                      <Button variant="secondary" size="sm" onClick={handleDownloadReport}>
                        <Download className="w-3.5 h-3.5" />
                        Export Word
                      </Button>
                      <Button variant="secondary" size="sm" onClick={handleEmailReport}>
                        <Mail className="w-3.5 h-3.5" />
                        Email
                      </Button>
                      <Button variant="secondary" size="sm" onClick={handleCopyReport}>
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? "Copied" : "Copy"}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          const reportData: DiagnosisReportData = {
                            source: "diagnosis",
                            protocolTitle: protocolFileName?.replace(/\.[^.]+$/, "") || "Experiment",
                            experimentSummary,
                            dataInterpretations: dataInterpretations ?? [],
                            diagnosedProblems: diagnosedProblems ?? [],
                            possibleSolutions: possibleSolutions ?? [],
                            updatedProtocol: reviewedProtocolText ?? updatedProtocol ?? "",
                          };
                          sessionStorage.removeItem("fmp:reportMarkdown");
                          sessionStorage.setItem("fmp:reportData", JSON.stringify(reportData));
                          router.push("/report");
                        }}
                      >
                        <ScrollText className="w-3.5 h-3.5" />
                        Full Report
                      </Button>
                    </section>
                  </div>
                </TabsContent>

                {/* Results — narrative content */}
                <TabsContent value="results">
                  <div className="space-y-8">
                    {/* § 1. Data Overview — only if data files were provided */}
                    {dataFiles.length > 0 && (
                      <section className="space-y-3">
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">Data Overview</h3>
                        {dataInterpretations === null ? (
                          <SectionSkeleton rows={3} />
                        ) : (
                          <DataPlots
                            dataFiles={dataFiles}
                            dataInterpretations={dataInterpretations}
                          />
                        )}
                      </section>
                    )}

                    {/* § 2. What Went Wrong — problems with matched solutions */}
                    <section className="space-y-3">
                      <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">What Went Wrong</h3>

                      {sortedProblems === null ? (
                        <SectionSkeleton rows={4} />
                      ) : sortedProblems.length === 0 ? (
                        <Card>
                          <div className="flex items-center gap-3 text-green-700">
                            <CheckCircle className="w-5 h-5" />
                            <p className="text-sm font-medium">
                              No major problems detected! Your experiment looks like it went well.
                            </p>
                          </div>
                        </Card>
                      ) : (
                        <>
                          {sortedProblems.map((prob, i) => {
                            const solution = solutionMap.get(i);
                            return (
                              <Card key={i}>
                                <div className="space-y-3">
                                  {/* Problem */}
                                  <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                      {severityBadge(prob.severity)}
                                      <h4 className="text-sm font-semibold text-slate-800">{prob.title}</h4>
                                      {prob.relatedProtocolStep && (
                                        <span className="text-xs text-slate-400">Step {prob.relatedProtocolStep}</span>
                                      )}
                                    </div>
                                    <div className="text-sm text-slate-600 space-y-1">
                                      <p><strong>Evidence:</strong> {prob.evidence}</p>
                                      <p><strong>Likely cause:</strong> {prob.likelyCause}</p>
                                    </div>
                                  </div>

                                  {/* Matched solution */}
                                  {solution && (
                                    <div className="border-t border-slate-100 pt-3">
                                      <h5 className="text-sm font-medium text-slate-700 flex items-center gap-2 mb-2">
                                        <Lightbulb className="w-4 h-4 text-amber-500" />
                                        How to fix it
                                      </h5>
                                      <ul className="text-sm text-slate-600 space-y-1 ml-6">
                                        {solution.solutions.map((s, j) => (
                                          <li key={j} className="list-disc">{s}</li>
                                        ))}
                                      </ul>
                                      {solution.protocolChanges && (
                                        <div className="mt-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-sm text-amber-800">
                                          <strong>Protocol change:</strong> {solution.protocolChanges}
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
                              </Card>
                            );
                          })}

                          {/* Unmatched solutions */}
                          {unmatchedSolutions.length > 0 && (
                            <div className="space-y-3">
                              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Additional Fixes</h4>
                              {unmatchedSolutions.map((sol, i) => (
                                <Card key={i}>
                                  <div className="space-y-2">
                                    <h4 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                                      <Lightbulb className="w-4 h-4 text-amber-500" />
                                      {sol.problem}
                                    </h4>
                                    <ul className="text-sm text-slate-600 space-y-1 ml-6">
                                      {sol.solutions.map((s, j) => (
                                        <li key={j} className="list-disc">{s}</li>
                                      ))}
                                    </ul>
                                    {sol.protocolChanges && (
                                      <div className="mt-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 text-sm text-amber-800">
                                        <strong>Protocol change:</strong> {sol.protocolChanges}
                                      </div>
                                    )}
                                  </div>
                                </Card>
                              ))}
                            </div>
                          )}
                        </>
                      )}

                      {/* Solutions still loading */}
                      {sortedProblems && sortedProblems.length > 0 && possibleSolutions === null && (
                        <SectionSkeleton rows={2} />
                      )}
                    </section>

                    {/* § 3. Export Bar */}
                    <section className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-6">
                      <Button variant="secondary" size="sm" onClick={handleDownloadReport}>
                        <Download className="w-3.5 h-3.5" />
                        Export Word
                      </Button>
                      <Button variant="secondary" size="sm" onClick={handleEmailReport}>
                        <Mail className="w-3.5 h-3.5" />
                        Email
                      </Button>
                      <Button variant="secondary" size="sm" onClick={handleCopyReport}>
                        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copied ? "Copied" : "Copy"}
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          const reportData: DiagnosisReportData = {
                            source: "diagnosis",
                            protocolTitle: protocolFileName?.replace(/\.[^.]+$/, "") || "Experiment",
                            experimentSummary,
                            dataInterpretations: dataInterpretations ?? [],
                            diagnosedProblems: diagnosedProblems ?? [],
                            possibleSolutions: possibleSolutions ?? [],
                            updatedProtocol: updatedProtocol ?? "",
                          };
                          sessionStorage.removeItem("fmp:reportMarkdown");
                          sessionStorage.setItem("fmp:reportData", JSON.stringify(reportData));
                          router.push("/report");
                        }}
                      >
                        <ScrollText className="w-3.5 h-3.5" />
                        Full Report
                      </Button>
                    </section>
                  </div>
                </TabsContent>
              </Tabs>

              {/* Spacer for mobile before chat */}
              <div className="lg:hidden h-4" />
            </div>

            {/* Right: Sticky Chat Panel */}
            <div className="lg:sticky lg:top-20 lg:h-[calc(100vh-6rem)] h-[500px] rounded-xl border border-slate-200 bg-white overflow-hidden flex flex-col">
              <ChatPanel
                protocolText={protocolText}
                experimentSummary={experimentSummary}
                diagnosisSummary={diagnosisSummary}
                initialQuestions={followUpQuestions}
                skillText={skillText}
              />
            </div>
          </div>
          );
        })()}
      </main>
      </div>
    </div>
  );
}
