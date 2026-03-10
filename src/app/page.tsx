"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import {
  FileText,
  FileDown,
  AlertTriangle,
  CheckCircle,
  Loader2,
  Beaker,
  Search,
  BookOpen,
  Lightbulb,
  ExternalLink,
  FileSearch,
  Mail,
  Globe,
  MessageSquare,
  X,
  Send,
  FlaskConical,
  LogOut,

  ScrollText,
  Copy,
  Check,
  Share2,
  HelpCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AnnotatedProtocol } from "@/components/results/AnnotatedProtocol";
import { ProtocolProvider, useProtocolContext } from "@/context/ProtocolContext";
import { ProtocolPanel } from "@/components/results/ProtocolPanel";
import { exportToDocx, exportToPdf, copyToClipboard } from "@/lib/export";
import { ChaseForMe } from "@/components/results/ChaseForMe";
import { PotentialIssues } from "@/components/results/PotentialIssues";
import { AiReferenceCard } from "@/components/results/AiReferenceCard";
import { PubMedCard } from "@/components/results/PubMedCard";
import { LinkifiedText } from "@/components/ui/LinkifiedText";
import type {
  AnalysisResult,
  LiteratureArticle,
  ReagentProductInfo,
  ProtocolStep,
  ProtocolIssue,
  ProtocolOptimization,
  ProtocolReference,
  ReagentProduct,
} from "@/types/analysis";
import type { AnalysisReportData } from "@/types/report";
import type { DataFile } from "@/types/diagnosis";

import type { PotentialIssuesResult } from "@/app/api/potential-issues/route";
import type { ChaseEmail } from "@/app/api/chase-for-me/route";
import { HeroCanvas } from "@/components/HeroCanvas";
import { SignInGate } from "@/components/SignInGate";
import { FeedbackModal } from "@/components/FeedbackModal";
import { InputView } from "@/components/InputView";
import { SectionSkeleton } from "@/components/SectionSkeleton";
import {
  TEST_PROTOCOL_TEXT,
  TEST_PROTOCOL_ANALYSIS,
  TEST_PROTOCOL_POTENTIAL_ISSUES,
  TEST_PROTOCOL_CHASE_EMAILS,
} from "@/lib/test-protocol";

type AppState = "input" | "uploading" | "analyzing" | "results" | "error";

/** Extract terms from the analysis to highlight in abstracts */
function getHighlightTerms(analysis: AnalysisResult): string[] {
  const terms = new Set<string>();

  // All reagents from protocol steps
  analysis.steps.forEach((step) => {
    step.reagents?.forEach((r) => {
      if (r.trim().length > 3) terms.add(r.trim());
    });
  });

  // Capitalised technical words (≥5 chars) from issue descriptions
  analysis.issues.forEach((issue) => {
    issue.description.split(/\s+/).forEach((w) => {
      const clean = w.replace(/[^a-zA-Z0-9-]/g, "");
      if (clean.length >= 5 && /^[A-Z]/.test(clean)) terms.add(clean);
    });
  });

  // Meaningful words from protocol title
  if (analysis.protocolTitle) {
    analysis.protocolTitle.split(/\s+/).forEach((w) => {
      const clean = w.replace(/[^a-zA-Z0-9-]/g, "");
      if (clean.length >= 5) terms.add(clean);
    });
  }

  return Array.from(terms);
}


/** Review tab content — uses ProtocolContext for working text */
function ReviewTabContent({
  analysis,
  protocolText,
  onShare,
  sourceLinks,
}: {
  analysis: AnalysisResult;
  protocolText: string;
  onShare: () => void;
  sourceLinks: Record<string, string>;
}) {
  const { workingText, updateWorkingText } = useProtocolContext();
  const [copied, setCopied] = useState(false);

  return (
    <div className="space-y-4">
      {analysis.improvedProtocol && (
        <Card className="p-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 mr-2">Export protocol:</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={async () => {
                await copyToClipboard(workingText);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy"}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => exportToDocx(workingText, analysis.protocolTitle)}
            >
              <FileText className="w-3.5 h-3.5" />
              Word
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => exportToPdf(workingText, analysis.protocolTitle)}
            >
              <FileDown className="w-3.5 h-3.5" />
              PDF
            </Button>
            {typeof navigator !== "undefined" && !!navigator.share && (
              <Button variant="secondary" size="sm" onClick={onShare}>
                <Share2 className="w-3.5 h-3.5" />
                Share
              </Button>
            )}
          </div>
        </Card>
      )}

      <AnnotatedProtocol
        protocolText={protocolText}
        improvedText={analysis.improvedProtocol}
        issues={analysis.issues}
        optimizations={analysis.optimizations}
        onWorkingTextChange={updateWorkingText}
        sourceLinks={sourceLinks}
      />
    </div>
  );
}


export default function Home() {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();
  const [appState, setAppState] = useState<AppState>("input");
  const [betaBannerVisible, setBetaBannerVisible] = useState(true);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [protocolText, setProtocolText] = useState("");
  const [skillText, setSkillText] = useState("");
  const [rawDataFiles, setRawDataFiles] = useState<File[]>([]);
  const [comments, setComments] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  // Per-section streaming state — null = still loading, value = ready to render
  const [protocolMeta, setProtocolMeta] = useState<{
    protocolTitle: string;
    summary: string;
  } | null>(null);
  const [steps, setSteps] = useState<ProtocolStep[] | null>(null);
  const [issues, setIssues] = useState<ProtocolIssue[] | null>(null);
  const [optimizations, setOptimizations] = useState<ProtocolOptimization[] | null>(null);
  const [references, setReferences] = useState<ProtocolReference[] | null>(null);
  const [reagentProducts, setReagentProducts] = useState<ReagentProduct[] | null>(null);
  const [improvedProtocol, setImprovedProtocol] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("analysis");

  // Synthetic full analysis object for child components (null until core sections arrive)
  const analysis: AnalysisResult | null =
    protocolMeta && steps && issues && optimizations
      ? {
          ...protocolMeta,
          steps,
          issues,
          optimizations,
          references: references ?? [],
          reagentProducts: reagentProducts ?? [],
          improvedProtocol: improvedProtocol ?? "",
        }
      : null;

  const [literature, setLiterature] = useState<LiteratureArticle[]>([]);
  const [literatureLoading, setLiteratureLoading] = useState(false);
  const [productInfo, setProductInfo] = useState<Record<string, ReagentProductInfo>>({});
  const [productsLoading, setProductsLoading] = useState(false);
  const [potentialIssuesData, setPotentialIssuesData] = useState<PotentialIssuesResult | null>(null);
  const [potentialIssuesLoading, setPotentialIssuesLoading] = useState(false);
  const [chaseEmails, setChaseEmails] = useState<ChaseEmail[]>([]);
  const [chaseLoading, setChaseLoading] = useState(false);
  const [sourceLinks, setSourceLinks] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [analysisStatus, setAnalysisStatus] = useState<string | null>(null);
  const [analysisStats, setAnalysisStats] = useState({ apiCalls: 0, agents: 0, tokens: 0, papers: 0, threads: 0, sources: 0, contextWords: 0, skills: 0 });
  const [analysisStartTime, setAnalysisStartTime] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Timer for analysis duration
  useEffect(() => {
    if (analysisStartTime === null) return;
    const interval = setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - analysisStartTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [analysisStartTime]);

  // Ref to avoid circular dependency: onDrop (useCallback) needs analyzeProtocol,
  // but analyzeProtocol is defined later. The ref is always current.
  const analyzeProtocolRef = useRef<(textOverride?: string) => Promise<void>>(async () => {});

  // Convert any image to JPEG via canvas — handles HEIC, large files, ensures Claude-compatible bytes
  const normalizeImage = (file: File): Promise<File> =>
    new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const MAX = 2048;
        let { naturalWidth: w, naturalHeight: h } = img;
        if (w > MAX || h > MAX) {
          if (w > h) { h = Math.round((h * MAX) / w); w = MAX; }
          else        { w = Math.round((w * MAX) / h); h = MAX; }
        }
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
        URL.revokeObjectURL(url);
        canvas.toBlob((blob) => {
          resolve(blob
            ? new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" })
            : file
          );
        }, "image/jpeg", 0.9);
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    let file = acceptedFiles[0];
    if (!file) return;

    setAppState("uploading");
    setFileName(file.name);
    setError(null);

    try {
      // Normalise images to JPEG before upload (handles HEIC, oversized photos, etc.)
      if (file.type.startsWith("image/")) {
        file = await normalizeImage(file);
      }

      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.error || "Failed to parse file");
      }

      setProtocolText(data.text);
      analyzeProtocolRef.current(data.text);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
      setAppState("error");
    }
  }, []);

  const analyzeProtocol = async (textOverride?: string) => {
    const text = textOverride || protocolText;
    if (!text.trim()) return;

    setAppState("analyzing");
    setError(null);
    setAnalysisStats({ apiCalls: 0, agents: 0, tokens: 0, papers: 0, threads: 0, sources: 0, contextWords: 0, skills: 0 });
    setAnalysisStartTime(Date.now());
    setElapsedSeconds(0);
    setProtocolMeta(null);
    setSteps(null);
    setIssues(null);
    setOptimizations(null);
    setReferences(null);
    setReagentProducts(null);
    setImprovedProtocol(null);
    setActiveTab("analysis");
    setLiterature([]);
    setLiteratureLoading(false);
    setProductInfo({});
    setPotentialIssuesData(null);
    setSourceLinks({});
    setChaseEmails([]);

    try {
      // Upload data files if any
      let parsedDataFiles: DataFile[] | undefined;
      if (rawDataFiles.length > 0) {
        const formData = new FormData();
        for (const f of rawDataFiles) formData.append("files", f);
        const uploadRes = await fetch("/api/upload-data", { method: "POST", body: formData });
        const uploadData = await uploadRes.json();
        if (uploadData.success) parsedDataFiles = uploadData.files;
      }

      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          skillText: skillText || undefined,
          dataFiles: parsedDataFiles,
          comments: comments || undefined,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: "Analysis failed" }));
        throw new Error(errData.error || "Analysis failed");
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let metaReceived = false;

      // Accumulate core sections to trigger secondary fetches once all arrive
      let coreSteps: ProtocolStep[] | null = null;
      let coreIssues: ProtocolIssue[] | null = null;
      let coreOpts: ProtocolOptimization[] | null = null;
      let coreMeta: { protocolTitle: string; summary: string } | null = null;

      let secondaryFired = false;
      const triggerSecondary = () => {
        if (secondaryFired) return;
        if (coreMeta && coreSteps && coreIssues && coreOpts) {
          secondaryFired = true;
          const synth: AnalysisResult = {
            ...coreMeta,
            steps: coreSteps,
            issues: coreIssues,
            optimizations: coreOpts,
            references: [],
            reagentProducts: [],
            improvedProtocol: "",
          };
          fetchChaseEmails(synth, text);
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop()!;
        for (const line of lines) {
          try {
            const obj = JSON.parse(line.trim());
            switch (obj.type) {
              case "status":
                setAnalysisStatus(obj.message);
                if (obj.apiCalls != null || obj.agents != null) {
                  setAnalysisStats((prev) => ({
                    ...prev,
                    apiCalls: obj.apiCalls ?? prev.apiCalls,
                    agents: obj.agents ?? prev.agents,
                    tokens: obj.tokens ?? prev.tokens,
                    ...(obj.papers != null && { papers: obj.papers }),
                    ...(obj.threads != null && { threads: obj.threads }),
                    ...(obj.sources != null && { sources: obj.sources }),
                    ...(obj.contextWords != null && { contextWords: obj.contextWords }),
                  }));
                }
                break;
              case "meta":
                coreMeta = { protocolTitle: obj.protocolTitle, summary: obj.summary };
                setProtocolMeta(coreMeta);
                setAnalysisStatus(null);
                if (!metaReceived) {
                  metaReceived = true;
                  // Stay on loading screen — switch to results when improvedProtocol arrives
                }
                const searchQuery = obj.protocolTitle || text.slice(0, 100);
                searchLiterature(searchQuery);
                triggerSecondary();
                break;
              case "steps":
                coreSteps = obj.data;
                setSteps(obj.data);
                triggerSecondary();
                break;
              case "issues":
                coreIssues = obj.data;
                setIssues(obj.data);
                triggerSecondary();
                break;
              case "optimizations":
                coreOpts = obj.data;
                setOptimizations(obj.data);
                triggerSecondary();
                break;
              case "references":
                setReferences(obj.data);
                break;
              case "reagentProducts":
                setReagentProducts(obj.data);
                if (obj.data?.length > 0) lookupProducts(obj.data);
                break;
              case "potentialIssues":
                setPotentialIssuesData({ success: true, ...obj.data });
                setPotentialIssuesLoading(false);
                break;
              case "sourceLinks":
                setSourceLinks(obj.data);
                break;
              case "improvedProtocol":
                setImprovedProtocol(obj.data);
                setAnalysisStartTime(null);
                setAppState("results");
                break;
              case "stats":
                setAnalysisStats((prev) => ({
                  ...prev,
                  apiCalls: obj.apiCalls ?? prev.apiCalls,
                  agents: obj.agents ?? prev.agents,
                  tokens: obj.tokens ?? prev.tokens,
                  papers: obj.papers ?? prev.papers,
                  threads: obj.threads ?? prev.threads,
                  sources: obj.sources ?? prev.sources,
                  contextWords: obj.contextWords ?? prev.contextWords,
                  skills: obj.skills ?? prev.skills,
                }));
                break;
            }
          } catch {
            // Incomplete or non-JSON line — skip
          }
        }
      }
      // Flush any remaining buffer content
      if (buffer.trim()) {
        try {
          const obj = JSON.parse(buffer.trim());
          if (obj.type === "improvedProtocol") setImprovedProtocol(obj.data);
        } catch { /* ignore */ }
      }

      if (!metaReceived) {
        throw new Error("Analysis failed: no response received from AI");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
      setAppState("error");
    }
  };
  analyzeProtocolRef.current = analyzeProtocol;

  const searchLiterature = async (query: string) => {
    setLiteratureLoading(true);
    try {
      const res = await fetch("/api/search-literature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: `${query} protocol method`, maxResults: 5 }),
      });
      const data = await res.json();
      if (data.success) {
        setLiterature(data.articles);
      }
    } catch {
      // Literature search is non-critical
    } finally {
      setLiteratureLoading(false);
    }
  };

  const lookupProducts = async (products: { name: string; supplier: string; catalogNumber: string }[]) => {
    setProductsLoading(true);
    try {
      const res = await fetch("/api/product-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ products }),
      });
      const data = await res.json();
      if (data.success && data.products) {
        const infoMap: Record<string, ReagentProductInfo> = {};
        for (const p of data.products) {
          infoMap[p.catalogNumber] = p;
        }
        setProductInfo(infoMap);
      }
    } catch {
      // Product lookup is non-critical
    } finally {
      setProductsLoading(false);
    }
  };

  // Potential issues are now fetched server-side in /api/analyze and
  // streamed as a "potentialIssues" NDJSON line.

  const fetchChaseEmails = async (data: AnalysisResult, text: string) => {
    setChaseLoading(true);
    try {
      const res = await fetch("/api/chase-for-me", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          protocolText: text,
          issues: data.issues,
          optimizations: data.optimizations,
          steps: data.steps,
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setChaseEmails(result.emails);
      }
    } catch {
      // Non-critical
    } finally {
      setChaseLoading(false);
    }
  };

  const reset = () => {
    setAppState("input");
    setProtocolText("");
    setSkillText("");
    setRawDataFiles([]);
    setComments("");
    setFileName(null);
    setProtocolMeta(null);
    setSteps(null);
    setIssues(null);
    setOptimizations(null);
    setReferences(null);
    setReagentProducts(null);
    setImprovedProtocol(null);
    setActiveTab("analysis");
    setLiterature([]);
    setProductInfo({});
    setPotentialIssuesData(null);
    setSourceLinks({});
    setChaseEmails([]);
    setError(null);
  };

  const handleShare = async () => {
    const content = improvedProtocol ?? protocolText;
    const title = protocolMeta?.protocolTitle ?? "Lab Protocol";
    const file = new File([content], `${title}.txt`, { type: "text/plain" });
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title });
      } else {
        await navigator.share({ title, text: content });
      }
    } catch {
      // User cancelled or share not supported — no-op
    }
  };

  // null while issues section is still loading
  const criticalCount = issues?.filter((i) => i.severity === "critical").length ?? null;
  const warningCount = issues?.filter((i) => i.severity === "warning").length ?? null;
  const infoCount = issues?.filter((i) => i.severity === "info").length ?? null;

  // ── Auth gate disabled — magic link verification removed for now ──
  // if (sessionStatus === "loading") { ... }
  // if (!session) { return <SignInGate />; }

  return (
    <div className="min-h-screen">
      <HeroCanvas />
      <div className="relative z-10">

      {/* ── ClawBio Powered-by Banner ──────────────────────────── */}
      <div className="relative overflow-hidden px-4 py-2.5" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)' }}>
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 80% 50% at 20% 40%, rgba(16,185,129,0.08) 0%, transparent 70%), radial-gradient(ellipse 60% 40% at 80% 60%, rgba(16,185,129,0.05) 0%, transparent 70%)' }} />
        <div className="max-w-6xl mx-auto flex items-center justify-between relative z-10">
          <a href="https://github.com/ClawBio/ClawBio" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/clawbio-logo.png" alt="ClawBio" className="h-7" style={{ filter: 'brightness(0) invert(1) sepia(1) saturate(5) hue-rotate(120deg)', animation: 'subtle-float 4s ease-in-out infinite' }} />
            <span className="text-gray-400 text-xs tracking-wide">
              Powered by <strong className="text-emerald-400 font-semibold">ClawBio</strong>
            </span>
          </a>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] text-emerald-400 tracking-widest uppercase font-medium" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)' }}>
            AI Agent Skill Library
          </span>
        </div>
      </div>

      {/* ── Beta banner ─────────────────────────────────────────── */}
      {betaBannerVisible && (
        <div className="bg-blue-600 text-white text-sm">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-3">
            <FlaskConical className="w-4 h-4 flex-shrink-0 opacity-80" />
            <p className="flex-1 text-center font-medium">
              This tool is in beta testing — your feedback shapes what we build next.
            </p>
            <button
              onClick={() => setFeedbackOpen(true)}
              className="flex-shrink-0 flex items-center gap-1.5 bg-white/20 hover:bg-white/30 border border-white/30 rounded-md px-3 py-1 text-xs font-semibold transition-colors"
            >
              <Send className="w-3 h-3" />
              Give Feedback
            </button>
            <button
              onClick={() => setBetaBannerVisible(false)}
              className="flex-shrink-0 text-white/60 hover:text-white transition-colors ml-1"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── Feedback modal ──────────────────────────────────────── */}
      <FeedbackModal open={feedbackOpen} onClose={() => setFeedbackOpen(false)} />

      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center">
              <Beaker className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900">Fix My Lab Protocol</h1>
              <p className="text-xs text-slate-500">AI-powered protocol analysis</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {appState === "results" && (
              <>
                <Button variant="secondary" size="sm" onClick={reset}>
                  New Analysis
                </Button>
              </>
            )}
            {session && (
              <>
                <span className="text-xs text-slate-500 hidden sm:inline">{session.user?.email}</span>
                <Button variant="ghost" size="sm" onClick={() => signOut()}>
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign out</span>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Input State */}
        {(appState === "input" || appState === "uploading") && (
          <InputView
            protocolText={protocolText}
            setProtocolText={setProtocolText}
            skillText={skillText}
            setSkillText={setSkillText}
            dataFiles={rawDataFiles}
            onDataFileDrop={(files) => setRawDataFiles((prev) => [...prev, ...files].slice(0, 5))}
            onRemoveDataFile={(i) => setRawDataFiles((prev) => prev.filter((_, j) => j !== i))}
            comments={comments}
            setComments={setComments}
            uploading={appState === "uploading"}
            fileName={fileName}
            onFileDrop={onDrop}
            onAnalyze={() => analyzeProtocol()}
            onLoadExample={() => {
              setProtocolText(TEST_PROTOCOL_TEXT);
              setFileName("Example Protocol");
              analyzeProtocol(TEST_PROTOCOL_TEXT);
            }}
            onLoadTest={() => {
              setProtocolText(TEST_PROTOCOL_TEXT);
              const q = TEST_PROTOCOL_ANALYSIS;
              setProtocolMeta({ protocolTitle: q.protocolTitle, summary: q.summary });
              setSteps(q.steps);
              setIssues(q.issues);
              setOptimizations(q.optimizations);
              setReferences(q.references);
              setReagentProducts(q.reagentProducts ?? []);
              setImprovedProtocol(q.improvedProtocol);
              setAppState("results");
              searchLiterature(q.protocolTitle || "RNA extraction");
              setPotentialIssuesData(TEST_PROTOCOL_POTENTIAL_ISSUES);
              setPotentialIssuesLoading(false);
              setChaseEmails(TEST_PROTOCOL_CHASE_EMAILS);
              setChaseLoading(false);
              if (q.reagentProducts?.length) {
                lookupProducts(q.reagentProducts);
              }
            }}
          />
        )}

        {/* Analyzing State */}
        {appState === "analyzing" && (
          <div className="max-w-md mx-auto text-center py-20">
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-6">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Analysing Your Protocol</h3>
            <p className="text-slate-500 mb-6">
              {analysisStatus || "Our AI is reviewing your protocol for errors, optimizations, and improvements..."}
            </p>
            <div className="flex flex-col items-start gap-2 text-left mx-auto max-w-xs">
              {(() => {
                const techniqueIdentified = analysisStatus !== "Identifying technique..." && analysisStatus !== null;
                const researchDone = analysisStatus === "Analysing protocol with research context..." || !!protocolMeta;
                const items = [
                  { label: "Reading protocol & identifying technique", done: techniqueIdentified },
                  { label: "Identifying steps", done: !!steps },
                  { label: "Searching literature", done: researchDone },
                  { label: "Reading community forums", done: researchDone },
                  { label: "Annotating issues", done: !!issues },
                  { label: "Suggesting optimizations", done: !!optimizations },
                  { label: "Generating improved protocol", done: !!improvedProtocol },
                ];
                const doneCount = items.filter((i) => i.done).length;
                return (
                  <>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mb-3">
                      <p className="text-xs text-slate-400">{doneCount} / {items.length} tasks</p>
                      {analysisStats.apiCalls > 0 && (
                        <p className="text-xs text-slate-400">{analysisStats.apiCalls} API call{analysisStats.apiCalls !== 1 ? "s" : ""}</p>
                      )}
                      {analysisStats.agents > 0 && (
                        <p className="text-xs text-slate-400">{analysisStats.agents} agent{analysisStats.agents !== 1 ? "s" : ""}</p>
                      )}
                      {analysisStats.papers > 0 && (
                        <p className="text-xs text-slate-400">{analysisStats.papers} paper{analysisStats.papers !== 1 ? "s" : ""}</p>
                      )}
                      {analysisStats.threads > 0 && (
                        <p className="text-xs text-slate-400">{analysisStats.threads} thread{analysisStats.threads !== 1 ? "s" : ""}</p>
                      )}
                      {analysisStats.sources > 0 && (
                        <p className="text-xs text-slate-400">{analysisStats.sources} source{analysisStats.sources !== 1 ? "s" : ""}</p>
                      )}
                      {analysisStats.skills > 0 && (
                        <p className="text-xs text-slate-400">{analysisStats.skills} skill{analysisStats.skills !== 1 ? "s" : ""}</p>
                      )}
                      {elapsedSeconds > 0 && (
                        <p className="text-xs text-slate-400">{elapsedSeconds}s elapsed</p>
                      )}
                    </div>
                    {items.map(({ label, done }) => (
                      <div key={label} className="flex items-center gap-2.5 text-sm">
                        {done ? (
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        ) : (
                          <Loader2 className="w-4 h-4 text-slate-300 animate-spin flex-shrink-0" />
                        )}
                        <span className={done ? "text-slate-700" : "text-slate-400"}>{label}</span>
                      </div>
                    ))}
                  </>
                );
              })()}
            </div>
          </div>
        )}

        {/* Error State */}
        {appState === "error" && (
          <div className="max-w-md mx-auto text-center py-20">
            <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="w-8 h-8 text-red-600" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Something Went Wrong</h3>
            <p className="text-slate-500 mb-6">{error}</p>
            <Button onClick={reset}>Try Again</Button>
          </div>
        )}

        {/* Results State — shown as soon as protocolMeta arrives */}
        {appState === "results" && (
          <ProtocolProvider initialText={protocolText}>
          <ErrorBoundary>
          <div className="space-y-6">
            {/* Streaming progress indicator */}
            {(!steps || !issues || !optimizations || !improvedProtocol || !reagentProducts) && (() => {
              const pending = [
                !steps && "steps",
                !issues && "issues",
                !optimizations && "optimizations",
                !improvedProtocol && "improved protocol",
                !reagentProducts && "reagents",
              ].filter(Boolean);
              return (
                <div className="flex items-center gap-3 bg-blue-50 border border-blue-200 rounded-lg px-4 py-2.5">
                  <Loader2 className="w-4 h-4 text-blue-600 animate-spin flex-shrink-0" />
                  <span className="text-sm text-blue-700">
                    Generating {pending.join(", ")}...
                  </span>
                </div>
              );
            })()}
            {/* Summary Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {protocolMeta?.protocolTitle ?? (
                    <span className="inline-block w-64 h-7 bg-slate-200 rounded animate-pulse" />
                  )}
                </h2>
                <p className="text-slate-600 mt-1">
                  {protocolMeta?.summary ?? (
                    <span className="inline-block w-96 h-4 bg-slate-100 rounded animate-pulse mt-1" />
                  )}
                </p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                {issues === null ? (
                  <span className="inline-block w-20 h-6 bg-slate-100 rounded-full animate-pulse" />
                ) : (
                  <>
                    {criticalCount! > 0 && (
                      <Badge variant="error">{criticalCount} Critical</Badge>
                    )}
                    {warningCount! > 0 && (
                      <Badge variant="warning">
                        {warningCount} Warning{warningCount! > 1 ? "s" : ""}
                      </Badge>
                    )}
                    {infoCount! > 0 && (
                      <Badge variant="info">{infoCount} Info</Badge>
                    )}
                    {issues.length === 0 && (
                      <Badge variant="pass">No Issues Found</Badge>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Main Tabs */}
            <Tabs defaultValue="analysis" value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="flex-wrap">
                <TabsTrigger value="analysis">
                  <FileText className="w-4 h-4 mr-1.5" />
                  Analysis
                </TabsTrigger>
                <TabsTrigger value="review">
                  <FileSearch className="w-4 h-4 mr-1.5" />
                  Review
                </TabsTrigger>
                <TabsTrigger value="potential-issues">
                  <Globe className="w-4 h-4 mr-1.5" />
                  Common Issues
                </TabsTrigger>
                <TabsTrigger value="literature">
                  <BookOpen className="w-4 h-4 mr-1.5" />
                  Literature
                </TabsTrigger>
                <TabsTrigger value="community">
                  <MessageSquare className="w-4 h-4 mr-1.5" />
                  Community
                </TabsTrigger>
                <TabsTrigger value="reagents">
                  <Beaker className="w-4 h-4 mr-1.5" />
                  Reagents
                </TabsTrigger>
                <TabsTrigger value="chase-for-me">
                  <Mail className="w-4 h-4 mr-1.5" />
                  Customer Support
                </TabsTrigger>
                <TabsTrigger value="faq">
                  <HelpCircle className="w-4 h-4 mr-1.5" />
                  FAQ
                </TabsTrigger>
              </TabsList>

              {/* Overview */}
              <TabsContent value="analysis">
                {analysis === null ? (
                  <SectionSkeleton rows={3} />
                ) : (
                <div className="space-y-5">
                  {/* Summary */}
                  {analysis.summary && (
                    <Card>
                      <p className="text-sm text-slate-700 leading-relaxed"><LinkifiedText text={analysis.summary} sourceLinks={sourceLinks} /></p>
                    </Card>
                  )}

                  {/* Issues by step */}
                  {(analysis.issues.length > 0 || analysis.optimizations.length > 0) && (() => {
                    const stepData = analysis.steps.map((s) => {
                      const stepIssues = analysis.issues.filter((i) => i.step === s.number);
                      const stepOpts = analysis.optimizations.filter((o) => o.step === s.number);
                      const crit = stepIssues.filter((i) => i.severity === "critical").length;
                      const warn = stepIssues.filter((i) => i.severity === "warning").length;
                      const info = stepIssues.filter((i) => i.severity === "info").length;
                      const tooltip = [
                        ...stepIssues.map((i) => `[${i.severity}] ${i.description}`),
                        ...stepOpts.map((o) => `[suggestion] ${o.description}`),
                      ].join("\n");
                      return { number: s.number, crit, warn, info, opts: stepOpts.length, total: stepIssues.length + stepOpts.length, tooltip };
                    }).filter((s) => s.total > 0);

                    if (stepData.length === 0) return null;
                    const maxPerStep = Math.max(...stepData.map((s) => s.total), 1);

                    return (
                      <Card>
                        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">Issues by Step</h4>
                        <div className="space-y-2.5">
                          {stepData.map((s) => (
                            <div key={s.number} className="flex items-center gap-2 cursor-default" title={s.tooltip}>
                              <span className="text-xs font-medium text-slate-700 w-8 flex-shrink-0 text-right">{s.number}</span>
                              <div className="flex-1 h-5 bg-slate-100 rounded-full overflow-hidden flex">
                                {s.crit > 0 && (
                                  <div className="bg-red-500 transition-all" style={{ width: `${(s.crit / maxPerStep) * 100}%` }} />
                                )}
                                {s.warn > 0 && (
                                  <div className="bg-amber-400 transition-all" style={{ width: `${(s.warn / maxPerStep) * 100}%` }} />
                                )}
                                {s.info > 0 && (
                                  <div className="bg-blue-400 transition-all" style={{ width: `${(s.info / maxPerStep) * 100}%` }} />
                                )}
                                {s.opts > 0 && (
                                  <div className="bg-violet-400 transition-all" style={{ width: `${(s.opts / maxPerStep) * 100}%` }} />
                                )}
                              </div>
                              <div className="flex items-center gap-1 w-20 flex-shrink-0">
                                {s.crit > 0 && <span className="text-[10px] font-semibold text-red-600">{s.crit}C</span>}
                                {s.warn > 0 && <span className="text-[10px] font-semibold text-amber-600">{s.warn}W</span>}
                                {s.info > 0 && <span className="text-[10px] font-semibold text-blue-500">{s.info}I</span>}
                                {s.opts > 0 && <span className="text-[10px] font-semibold text-violet-500">{s.opts}S</span>}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-slate-400 mt-3 pt-2 border-t border-slate-100">
                          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-red-500" />Critical</span>
                          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-amber-400" />Warning</span>
                          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-blue-400" />Info</span>
                          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-violet-400" />Suggestion</span>
                        </div>
                      </Card>
                    );
                  })()}

                  {/* General notes */}
                  {(() => {
                    const generalIssues = analysis.issues.filter((i) => !i.step);
                    const generalOpts = analysis.optimizations.filter((o) => !o.step);
                    if (generalIssues.length === 0 && generalOpts.length === 0) return null;
                    return (
                      <div className="space-y-2">
                        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wide">General Notes</h4>
                        {generalIssues.map((issue, i) => (
                          <div key={`gi-${i}`} className="flex items-center gap-2.5 rounded-lg p-2.5 bg-white border border-slate-200">
                            <Badge variant={issue.severity === "critical" ? "error" : issue.severity === "warning" ? "warning" : "info"}>
                              {issue.severity}
                            </Badge>
                            <p className="text-sm text-slate-700 flex-1 min-w-0"><LinkifiedText text={issue.description} sourceLinks={sourceLinks} /></p>
                          </div>
                        ))}
                        {generalOpts.map((opt, i) => (
                          <div key={`go-${i}`} className="flex items-center gap-2.5 rounded-lg p-2.5 bg-white border border-slate-200">
                            <Lightbulb className="w-4 h-4 text-purple-500 flex-shrink-0" />
                            <p className="text-sm text-slate-700 flex-1 min-w-0"><LinkifiedText text={opt.description} sourceLinks={sourceLinks} /></p>
                          </div>
                        ))}
                      </div>
                    );
                  })()}

                  {analysis.issues.length === 0 && analysis.optimizations.length === 0 && (
                    <Card className="text-center">
                      <CheckCircle className="w-10 h-10 text-green-500 mx-auto mb-2" />
                      <p className="text-sm font-medium text-slate-800">No issues detected</p>
                    </Card>
                  )}
                </div>
                )}
              </TabsContent>

              {/* Review — Annotated Protocol + Export */}
              <TabsContent value="review">
                {analysis ? (
                  <ReviewTabContent
                    analysis={analysis}
                    protocolText={protocolText}
                    onShare={handleShare}
                    sourceLinks={sourceLinks}
                  />
                ) : (
                  <SectionSkeleton rows={4} />
                )}
              </TabsContent>

              {/* Common Issues */}
              <TabsContent value="potential-issues">
                {analysis ? (
                  <PotentialIssues analysis={analysis} protocolText={protocolText} prefetchedData={potentialIssuesData} prefetchedLoading={potentialIssuesLoading} />
                ) : (
                  <SectionSkeleton rows={3} />
                )}
              </TabsContent>

              {/* Literature */}
              <TabsContent value="literature">
                <div className="space-y-4">
                  {/* AI-suggested references — fetches real PubMed data + relevant excerpt */}
                  {references !== null && references.length > 0 && (
                    <div className="space-y-3">
                      <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">AI-Identified References</h3>
                      {references.map((ref, i) => (
                        <AiReferenceCard key={i} ref_={ref} index={i} />
                      ))}
                    </div>
                  )}

                  {/* PubMed results with abstracts */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      PubMed Results
                    </h3>
                    {literatureLoading ? (
                      <Card>
                        <div className="flex items-center gap-2 text-slate-500">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-sm">Searching PubMed for related publications...</span>
                        </div>
                      </Card>
                    ) : literature.length === 0 ? (
                      <Card>
                        <p className="text-sm text-slate-500">No articles found.</p>
                      </Card>
                    ) : (
                      literature.map((article, i) => (
                        <PubMedCard
                          key={article.pmid}
                          article={article}
                          hlTerms={analysis ? getHighlightTerms(analysis) : []}
                          protocolTitle={protocolMeta?.protocolTitle}
                          index={i}
                        />
                      ))
                    )}
                  </div>

                </div>
              </TabsContent>

              {/* Community */}
              <TabsContent value="community">
                <div className="space-y-6">
                  {/* ResearchGate */}
                  <section className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Search className="w-5 h-5 text-teal-600" />
                      <h3 className="text-base font-semibold text-slate-900">ResearchGate Q&amp;A</h3>
                    </div>
                    <p className="text-xs text-slate-400">
                      Searching for: <span className="font-medium text-slate-600">&ldquo;{protocolMeta?.protocolTitle || "lab protocol"}&rdquo;</span>
                    </p>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {[
                        { label: "Protocol Q&A",           suffix: "protocol questions answers" },
                        { label: "Troubleshooting",        suffix: "troubleshooting problems" },
                        { label: "Methods & techniques",   suffix: "methods techniques" },
                        { label: "Reagent alternatives",   suffix: "reagent alternative substitution" },
                        { label: "Optimisation tips",      suffix: "optimisation tips improve yield" },
                        { label: "Common mistakes",        suffix: "common mistakes errors pitfalls" },
                        { label: "Buffer & concentration", suffix: "buffer concentration preparation" },
                        { label: "Temperature & timing",   suffix: "temperature incubation time" },
                        { label: "Low yield / no signal",  suffix: "low yield no signal failed" },
                        { label: "Contamination issues",   suffix: "contamination purity degradation" },
                        { label: "Equipment & settings",   suffix: "equipment settings parameters" },
                        { label: "Reproducibility",        suffix: "reproducibility variability batch" },
                      ].map(({ label, suffix }) => {
                        const title = protocolMeta?.protocolTitle || "lab protocol";
                        const query = `${title} ${suffix}`;
                        const q = encodeURIComponent(query);
                        return (
                          <a
                            key={suffix}
                            href={`https://www.researchgate.net/search/question?q=${q}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex flex-col gap-1 p-3 rounded-lg border border-slate-200 hover:border-teal-400 hover:bg-teal-50 transition-colors group"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <MessageSquare className="w-3.5 h-3.5 text-teal-500 flex-shrink-0" />
                                <span className="text-sm font-medium text-slate-700 group-hover:text-teal-800">{label}</span>
                              </div>
                              <ExternalLink className="w-3 h-3 text-slate-300 group-hover:text-teal-500 flex-shrink-0" />
                            </div>
                            <p className="text-xs text-slate-400 group-hover:text-teal-600 truncate pl-5">&ldquo;{query}&rdquo;</p>
                          </a>
                        );
                      })}
                    </div>
                  </section>
                </div>
              </TabsContent>

              {/* Reagents & Products */}
              <TabsContent value="reagents">
                {reagentProducts === null ? (
                  <SectionSkeleton rows={3} />
                ) : reagentProducts.length === 0 ? (
                  <Card className="text-center py-10">
                    <Beaker className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500">No reagents or products identified in this protocol.</p>
                  </Card>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-9 h-9 rounded-lg bg-teal-100 flex items-center justify-center flex-shrink-0">
                        <Beaker className="w-5 h-5 text-teal-600" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">Reagents &amp; Products</h3>
                        <p className="text-sm text-slate-500 mt-0.5">{reagentProducts.length} reagent{reagentProducts.length !== 1 ? 's' : ''} identified in this protocol.</p>
                      </div>
                    </div>
                    {productsLoading && (
                      <Card>
                        <div className="flex items-center gap-2 text-slate-500">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-sm">Looking up product information...</span>
                        </div>
                      </Card>
                    )}
                    <div className="grid gap-3 sm:grid-cols-2">
                      {reagentProducts.map((product, i) => {
                        const info = productInfo[product.catalogNumber];
                        return (
                          <Card key={i} className="p-4">
                            <div className="flex-1 min-w-0">
                              {info?.productUrl ? (
                                <a
                                  href={info.productUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm font-medium text-blue-700 hover:text-blue-900 hover:underline inline-flex items-center gap-1 group"
                                >
                                  {product.name}
                                  <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                                </a>
                              ) : (
                                <p className="text-sm font-medium text-slate-800">{product.name}</p>
                              )}
                              <p className="text-xs text-slate-500 mt-0.5">
                                {product.supplier} — <span className="font-mono">{product.catalogNumber}</span>
                              </p>
                              <p className="text-xs text-slate-600 mt-1">{product.purpose}</p>
                            </div>
                            {info?.description && (
                              <p className="text-xs text-slate-500 mt-2 line-clamp-2">{info.description}</p>
                            )}
                            <div className="flex flex-wrap items-center gap-2 mt-2">
                              {product.storageConditions && (
                                <Badge variant="info">{product.storageConditions}</Badge>
                              )}
                              {product.hazards && (
                                <Badge variant="warning">{product.hazards}</Badge>
                              )}
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                )}
              </TabsContent>

              {/* Chase for Me */}
              <TabsContent value="chase-for-me">
                {analysis ? (
                  <ChaseForMe analysis={analysis} protocolText={protocolText} prefetchedEmails={chaseEmails} prefetchedLoading={chaseLoading} />
                ) : (
                  <SectionSkeleton rows={3} />
                )}
              </TabsContent>

              {/* FAQ */}
              <TabsContent value="faq">
                <div className="max-w-2xl space-y-4">
                  {[
                    {
                      q: "Is my data stored?",
                      a: "No. Your protocol text, uploaded files, and analysis results are processed in-memory and never saved to any database or disk. Once you close or refresh the page, everything is gone.",
                    },
                    {
                      q: "How is my data processed?",
                      a: (
                        <>
                          All analysis is performed by the{" "}
                          <a href="https://www.anthropic.com/api" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Anthropic API</a>
                          {" "}(Claude). Your protocol text and any uploaded data are sent to Anthropic for processing and returned to your browser. Anthropic does not train on API inputs. See their{" "}
                          <a href="https://www.anthropic.com/policies/privacy" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Privacy Policy</a>
                          {" "}and{" "}
                          <a href="https://www.anthropic.com/policies/aup" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Usage Policy</a>.
                        </>
                      ),
                    },
                    {
                      q: "Can I use this for sensitive or unpublished protocols?",
                      a: "Your data is sent to Anthropic's API but is not stored by this site or used for model training. If your institution has strict data policies, check with your data governance team before uploading confidential protocols.",
                    },
                    {
                      q: "How accurate is the analysis?",
                      a: "The AI provides expert-level suggestions but is not infallible. Always validate critical recommendations against published literature and your own domain expertise before changing a protocol.",
                    },
                    {
                      q: "What file formats are supported?",
                      a: "Protocol upload: PDF, Word (.docx), plain text, and photos of handwritten protocols. Data files: CSV, Excel, images (gel photos, plate reader output), PDF reports, and instrument-specific formats.",
                    },
                    {
                      q: "Is this free?",
                      a: "Yes. Fix My Lab Protocol is a free research tool. API costs are covered by the project.",
                    },
                  ].map(({ q, a }, i) => (
                    <Card key={i}>
                      <h4 className="text-sm font-semibold text-slate-800 mb-1">{q}</h4>
                      <p className="text-sm text-slate-600 leading-relaxed">{a}</p>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            </Tabs>
            <ProtocolPanel
              protocolTitle={protocolMeta?.protocolTitle ?? "Protocol"}
              activeTab={activeTab}
            />
          </div>
          </ErrorBoundary>
          </ProtocolProvider>
        )}
      </main>

      {/* ClawBio Footer */}
      <footer className="px-4 py-8 mt-8 relative" style={{ background: '#0f172a' }}>
        <div className="absolute top-0 left-0 right-0 h-px" style={{ background: 'linear-gradient(90deg, transparent, rgba(16,185,129,0.4), transparent)' }} />
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Left: logo + tagline */}
            <a href="https://github.com/ClawBio/ClawBio" target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 group">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/clawbio-logo.png" alt="ClawBio" className="h-11" style={{ filter: 'brightness(0) invert(1) sepia(1) saturate(5) hue-rotate(120deg)' }} />
              <div>
                <div className="text-white font-bold text-lg tracking-tight group-hover:text-emerald-400 transition-colors">ClawBio</div>
                <div className="text-gray-500 text-xs mt-0.5">The first bioinformatics-native AI agent skill library</div>
              </div>
            </a>

            {/* Right: feature pills */}
            <div className="flex flex-wrap items-center gap-2">
              {["Local-first", "Privacy-focused", "Reproducible"].map((label) => (
                <span key={label} className="px-3 py-1 rounded-full text-[11px] text-emerald-400 tracking-wide" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.25)' }}>
                  {label}
                </span>
              ))}
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-800 mt-6 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-gray-600 text-xs">
              Fix My Lab Protocol — Built for laboratory researchers &middot;{" "}
              <a href="https://jaydata.bio" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-gray-400 transition-colors">
                jaydata.bio
              </a>
            </p>
            <a href="https://github.com/ClawBio/ClawBio" target="_blank" rel="noopener noreferrer" className="text-xs text-emerald-500 hover:text-emerald-400 transition-colors font-medium">
              github.com/ClawBio/ClawBio
            </a>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
