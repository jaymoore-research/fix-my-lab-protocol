"use client";

import React, { useState, useCallback, useRef, type FormEvent } from "react";
import { useSession, signOut } from "next-auth/react";
import { useDropzone } from "react-dropzone";
import {
  Upload,
  FileText,
  AlertTriangle,
  CheckCircle,
  Info,
  Loader2,
  Beaker,
  Search,
  Sparkles,
  ClipboardPaste,
  BookOpen,
  Lightbulb,
  ShieldAlert,
  ExternalLink,
  ClipboardList,
  Lock,
  FileSearch,
  Mail,
  Globe,
  MessageSquare,
  X,
  Send,
  FlaskConical,
  Share2,
  Camera,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { AnnotatedProtocol } from "@/components/results/AnnotatedProtocol";
import ImprovedProtocol from "@/components/ImprovedProtocol";
import { ChaseForMe } from "@/components/results/ChaseForMe";
import { PotentialIssues } from "@/components/results/PotentialIssues";
import { AiReferenceCard } from "@/components/results/AiReferenceCard";
import { PubMedCard } from "@/components/results/PubMedCard";
import { HighlightedText } from "@/components/ui/HighlightedText";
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
import type { CommunityThread } from "@/app/api/search-community/route";
import type { PotentialIssuesResult } from "@/app/api/potential-issues/route";
import type { ChaseEmail } from "@/app/api/chase-for-me/route";
import { HeroCanvas } from "@/components/HeroCanvas";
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


/** Skeleton loader for sections still streaming in */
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

function SignInGate() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSending(true);
    setError("");

    const res = await fetch("/api/auth/send-magic-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase() }),
    });

    if (res.ok) {
      setSent(true);
    } else {
      const data = await res.json();
      setError(data.error || "Something went wrong.");
    }
    setSending(false);
  }

  if (sent) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 flex items-center justify-center">
        <div className="max-w-md mx-auto px-6 text-center space-y-6">
          <div className="w-14 h-14 rounded-xl bg-green-100 flex items-center justify-center mx-auto">
            <Mail className="w-7 h-7 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Check your email</h1>
          <p className="text-slate-600">
            We sent a sign-in link to <strong>{email}</strong>. Click the link to access Fix My Lab Protocol.
          </p>
          <p className="text-sm text-slate-400">The link expires in 15 minutes.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50 flex items-center justify-center">
      <div className="max-w-md mx-auto px-6 text-center space-y-6">
        <div className="w-14 h-14 rounded-xl bg-blue-600 flex items-center justify-center mx-auto">
          <Beaker className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Fix My Lab Protocol</h1>
        <p className="text-slate-600">
          AI-powered protocol analysis for UKDRI researchers. Enter your <strong>@ukdri.ac.uk</strong> email to sign in.
        </p>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            placeholder="you@ukdri.ac.uk"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <Button variant="primary" size="lg" type="submit" disabled={sending}>
            {sending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Mail className="w-4 h-4" />
                Send sign-in link
              </>
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function Home() {
  const { data: session, status: sessionStatus } = useSession();
  const [appState, setAppState] = useState<AppState>("input");
  const [betaBannerVisible, setBetaBannerVisible] = useState(true);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackName, setFeedbackName] = useState("");
  const [feedbackEmail, setFeedbackEmail] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");
  const [feedbackSending, setFeedbackSending] = useState(false);
  const [protocolText, setProtocolText] = useState("");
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
  const [communityThreads, setCommunityThreads] = useState<CommunityThread[]>([]);
  const [communityLoading, setCommunityLoading] = useState(false);
  const [productInfo, setProductInfo] = useState<Record<string, ReagentProductInfo>>({});
  const [productsLoading, setProductsLoading] = useState(false);
  const [potentialIssuesData, setPotentialIssuesData] = useState<PotentialIssuesResult | null>(null);
  const [potentialIssuesLoading, setPotentialIssuesLoading] = useState(false);
  const [chaseEmails, setChaseEmails] = useState<ChaseEmail[]>([]);
  const [chaseLoading, setChaseLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const analyzeProtocol = async (textOverride?: string) => {
    const text = textOverride || protocolText;
    if (!text.trim()) return;

    setAppState("analyzing");
    setError(null);
    setProtocolMeta(null);
    setSteps(null);
    setIssues(null);
    setOptimizations(null);
    setReferences(null);
    setReagentProducts(null);
    setImprovedProtocol(null);
    setLiterature([]);
    setLiteratureLoading(false);
    setCommunityThreads([]);
    setCommunityLoading(false);
    setProductInfo({});
    setPotentialIssuesData(null);
    setChaseEmails([]);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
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
          fetchPotentialIssues(synth, text);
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
              case "meta":
                coreMeta = { protocolTitle: obj.protocolTitle, summary: obj.summary };
                setProtocolMeta(coreMeta);
                if (!metaReceived) {
                  metaReceived = true;
                  setAppState("results");
                }
                const searchQuery = obj.protocolTitle || text.slice(0, 100);
                searchLiterature(searchQuery);
                searchCommunity(searchQuery);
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
              case "improvedProtocol":
                setImprovedProtocol(obj.data);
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

  const searchCommunity = async (query: string) => {
    setCommunityLoading(true);
    try {
      const res = await fetch("/api/search-community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: `${query} protocol`, maxResults: 6 }),
      });
      const data = await res.json();
      if (data.success) {
        setCommunityThreads(data.threads);
      }
    } catch {
      // Community search is non-critical
    } finally {
      setCommunityLoading(false);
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

  const fetchPotentialIssues = async (data: AnalysisResult, text: string) => {
    setPotentialIssuesLoading(true);
    try {
      const res = await fetch("/api/potential-issues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          protocolText: text,
          protocolTitle: data.protocolTitle,
          steps: data.steps,
          issues: data.issues,
          optimizations: data.optimizations,
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        setPotentialIssuesData(result);
      }
    } catch {
      // Non-critical
    } finally {
      setPotentialIssuesLoading(false);
    }
  };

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
    setFileName(null);
    setProtocolMeta(null);
    setSteps(null);
    setIssues(null);
    setOptimizations(null);
    setReferences(null);
    setReagentProducts(null);
    setImprovedProtocol(null);
    setLiterature([]);
    setCommunityThreads([]);
    setProductInfo({});
    setPotentialIssuesData(null);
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

  // ── Auth gate ──────────────────────────────────────────────
  if (sessionStatus === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (!session) {
    return <SignInGate />;
  }

  return (
    <div className="min-h-screen">
      <HeroCanvas />
      <div className="relative z-10">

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
      {feedbackOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) setFeedbackOpen(false); }}
        >
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-5 h-5 text-blue-600" />
                <h2 className="text-base font-semibold text-slate-900">Beta Feedback</h2>
              </div>
              <button onClick={() => setFeedbackOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {feedbackSent ? (
              <div className="px-6 py-10 text-center">
                <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-3" />
                <p className="text-base font-semibold text-slate-800">Thanks for the feedback!</p>
                <p className="text-sm text-slate-500 mt-1">It really helps improve the tool.</p>
                <button
                  onClick={() => { setFeedbackOpen(false); setFeedbackSent(false); setFeedbackMessage(""); setFeedbackName(""); setFeedbackEmail(""); }}
                  className="mt-5 text-sm text-blue-600 hover:underline"
                >
                  Close
                </button>
              </div>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setFeedbackError("");
                  setFeedbackSending(true);
                  try {
                    const res = await fetch("/api/feedback", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        name: feedbackName,
                        email: feedbackEmail,
                        message: feedbackMessage,
                      }),
                    });
                    if (!res.ok) {
                      const data = await res.json().catch(() => null);
                      throw new Error(data?.error || "Failed to send feedback");
                    }
                    setFeedbackSent(true);
                  } catch (err) {
                    setFeedbackError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
                  } finally {
                    setFeedbackSending(false);
                  }
                }}
                className="px-6 py-5 space-y-4"
              >
                <p className="text-sm text-slate-500 leading-relaxed">
                  Found a bug? Want a feature? Tell us anything — we read every message.
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Name (optional)</label>
                    <input
                      type="text"
                      value={feedbackName}
                      onChange={(e) => setFeedbackName(e.target.value)}
                      placeholder="Your name"
                      className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1">Email (optional)</label>
                    <input
                      type="email"
                      value={feedbackEmail}
                      onChange={(e) => setFeedbackEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Feedback / Feature Request <span className="text-red-400">*</span>
                  </label>
                  <textarea
                    required
                    rows={5}
                    value={feedbackMessage}
                    onChange={(e) => setFeedbackMessage(e.target.value)}
                    placeholder="e.g. 'The review tab highlights the wrong step' or 'I'd love to be able to export annotated PDFs'"
                    className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  />
                </div>
                {feedbackError && (
                  <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{feedbackError}</p>
                )}
                <button
                  type="submit"
                  disabled={feedbackSending}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-lg py-2.5 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  {feedbackSending ? "Sending…" : "Send Feedback"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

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
                {typeof navigator !== "undefined" && !!navigator.share && (
                  <Button variant="secondary" size="sm" onClick={handleShare}>
                    <Share2 className="w-3.5 h-3.5" />
                    Share
                  </Button>
                )}
                <Button variant="secondary" size="sm" onClick={reset}>
                  New Analysis
                </Button>
              </>
            )}
            <span className="text-xs text-slate-500 hidden sm:inline">{session.user?.email}</span>
            <Button variant="ghost" size="sm" onClick={() => signOut()}>
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Input State */}
        {(appState === "input" || appState === "uploading") && (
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
                      searchCommunity(q.protocolTitle || "RNA extraction");
                      setPotentialIssuesData(TEST_PROTOCOL_POTENTIAL_ISSUES);
                      setPotentialIssuesLoading(false);
                      setChaseEmails(TEST_PROTOCOL_CHASE_EMAILS);
                      setChaseLoading(false);
                      if (q.reagentProducts?.length) {
                        lookupProducts(q.reagentProducts);
                      }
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
                {appState === "uploading" ? (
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
                onClick={() => analyzeProtocol()}
                disabled={!protocolText.trim()}
              >
                <Sparkles className="w-4 h-4" />
                Analyse Protocol
              </Button>
            </div>
          </div>
        )}

        {/* Analyzing State */}
        {appState === "analyzing" && (
          <div className="max-w-md mx-auto text-center py-20">
            <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-6">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Analysing Your Protocol</h3>
            <p className="text-slate-500">
              Our AI is reviewing your protocol for errors, optimizations, and improvements...
            </p>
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
          <ErrorBoundary>
          <div className="space-y-6">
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
            <Tabs defaultValue="analysis">
              <TabsList className="flex-wrap">
                <TabsTrigger value="analysis">
                  <FileText className="w-4 h-4 mr-1.5" />
                  Analysis
                </TabsTrigger>
                <TabsTrigger value="review">
                  <FileSearch className="w-4 h-4 mr-1.5" />
                  Review
                </TabsTrigger>
                <TabsTrigger value="improved">
                  <Sparkles className="w-4 h-4 mr-1.5" />
                  Improved Protocol
                </TabsTrigger>
                <TabsTrigger value="reagents">
                  <Beaker className="w-4 h-4 mr-1.5" />
                  Reagents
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
                <TabsTrigger value="chase-for-me">
                  <Mail className="w-4 h-4 mr-1.5" />
                  Customer Support
                </TabsTrigger>
              </TabsList>

              {/* Combined Analysis — Steps with inline Issues & Optimizations */}
              <TabsContent value="analysis">
                {analysis === null ? (
                  <SectionSkeleton rows={4} />
                ) : (
                <div className="space-y-3">
                  {/* General issues (not tied to a step) */}
                  {(() => {
                    const generalIssues = analysis.issues.filter((i) => !i.step);
                    const generalOpts = analysis.optimizations.filter((o) => !o.step);
                    if (generalIssues.length === 0 && generalOpts.length === 0) return null;
                    return (
                      <Card>
                        <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">General</h3>
                        <div className="space-y-2.5">
                          {generalIssues.map((issue, i) => (
                            <div key={`gi-${i}`} className={`flex items-start gap-2.5 rounded-lg p-2.5 ${
                              issue.severity === "critical" ? "bg-red-50" :
                              issue.severity === "warning" ? "bg-amber-50" : "bg-blue-50"
                            }`}>
                              {issue.severity === "critical" && <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />}
                              {issue.severity === "warning" && <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />}
                              {issue.severity === "info" && <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />}
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1.5 mb-0.5">
                                  <Badge variant={issue.severity === "critical" ? "error" : issue.severity === "warning" ? "warning" : "info"}>
                                    {issue.severity}
                                  </Badge>
                                </div>
                                <p className="text-sm text-slate-800">{issue.description}</p>
                                <p className="text-xs text-slate-500 mt-1"><span className="font-medium">Suggestion:</span> {issue.suggestion}</p>
                              </div>
                            </div>
                          ))}
                          {generalOpts.map((opt, i) => (
                            <div key={`go-${i}`} className="flex items-start gap-2.5 rounded-lg p-2.5 bg-purple-50">
                              <Lightbulb className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm text-slate-800">{opt.description}</p>
                                <p className="text-xs text-slate-500 mt-1"><span className="font-medium">Impact:</span> {opt.impact}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </Card>
                    );
                  })()}

                  {/* Steps with their issues and optimizations */}
                  {analysis.steps.map((step) => {
                    const stepIssues = analysis.issues.filter((i) => i.step === step.number);
                    const stepOpts = analysis.optimizations.filter((o) => o.step === step.number);
                    const hasCritical = stepIssues.some((i) => i.severity === "critical");
                    const hasWarning = stepIssues.some((i) => i.severity === "warning");

                    return (
                      <Card key={step.number} className={`${
                        hasCritical ? "border-l-4 border-l-red-400" :
                        hasWarning ? "border-l-4 border-l-amber-400" :
                        stepIssues.length > 0 ? "border-l-4 border-l-blue-400" :
                        stepOpts.length > 0 ? "border-l-4 border-l-purple-400" : ""
                      }`}>
                        {/* Step header */}
                        <div className="flex items-start gap-3">
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 ${
                            hasCritical ? "bg-red-100 text-red-700" :
                            hasWarning ? "bg-amber-100 text-amber-700" :
                            "bg-blue-100 text-blue-700"
                          }`}>
                            {step.number}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm text-slate-800 font-medium">{step.description}</p>
                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                              {step.duration && (
                                <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">{step.duration}</span>
                              )}
                              {step.temperature && (
                                <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">{step.temperature}</span>
                              )}
                              {step.reagents?.map((r) => (
                                <span key={r} className="inline-flex items-center rounded-full border border-gray-200 px-2 py-0.5 text-xs font-medium text-gray-600">{r}</span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Inline issues and optimizations for this step */}
                        {(stepIssues.length > 0 || stepOpts.length > 0) && (
                          <div className="mt-3 ml-10 space-y-2">
                            {stepIssues.map((issue, i) => (
                              <div key={`i-${i}`} className={`flex items-start gap-2.5 rounded-lg p-2.5 ${
                                issue.severity === "critical" ? "bg-red-50" :
                                issue.severity === "warning" ? "bg-amber-50" : "bg-blue-50"
                              }`}>
                                {issue.severity === "critical" && <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />}
                                {issue.severity === "warning" && <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />}
                                {issue.severity === "info" && <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5 mb-0.5">
                                    <Badge variant={issue.severity === "critical" ? "error" : issue.severity === "warning" ? "warning" : "info"}>
                                      {issue.severity}
                                    </Badge>
                                  </div>
                                  <p className="text-sm text-slate-800">{issue.description}</p>
                                  <p className="text-xs text-slate-500 mt-1"><span className="font-medium">Suggestion:</span> {issue.suggestion}</p>
                                </div>
                              </div>
                            ))}
                            {stepOpts.map((opt, i) => (
                              <div key={`o-${i}`} className="flex items-start gap-2.5 rounded-lg p-2.5 bg-purple-50">
                                <Lightbulb className="w-4 h-4 text-purple-500 mt-0.5 flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm text-slate-800">{opt.description}</p>
                                  <p className="text-xs text-slate-500 mt-1"><span className="font-medium">Impact:</span> {opt.impact}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </Card>
                    );
                  })}

                  {/* Summary footer */}
                  {analysis.issues.length === 0 && analysis.optimizations.length === 0 && (
                    <Card className="text-center">
                      <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-3" />
                      <p className="text-lg font-medium text-slate-800">No issues detected</p>
                      <p className="text-slate-500">Your protocol looks good!</p>
                    </Card>
                  )}
                </div>
                )}
              </TabsContent>

              {/* Review — Annotated Protocol */}
              <TabsContent value="review">
                {analysis ? (
                  <AnnotatedProtocol
                    protocolText={protocolText}
                    improvedText={analysis.improvedProtocol}
                    issues={analysis.issues}
                    optimizations={analysis.optimizations}
                  />
                ) : (
                  <SectionSkeleton rows={4} />
                )}
              </TabsContent>

              {/* Improved Protocol */}
              <TabsContent value="improved">
                {analysis === null || improvedProtocol === null ? (
                  <SectionSkeleton rows={6} />
                ) : (
                  <ImprovedProtocol analysis={analysis} originalText={protocolText} />
                )}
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
                  {/* Reddit discussions */}
                  <section className="space-y-3">
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-orange-500" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/>
                      </svg>
                      <h3 className="text-base font-semibold text-slate-900">Reddit Discussions</h3>
                      <span className="text-xs text-slate-400">from r/labrats, r/biochemistry &amp; related</span>
                      {communityLoading && <Loader2 className="w-3.5 h-3.5 animate-spin text-slate-400 ml-1" />}
                    </div>
                    {communityLoading ? (
                      <Card>
                        <div className="flex items-center gap-2 text-slate-500">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-sm">Searching Reddit lab communities...</span>
                        </div>
                      </Card>
                    ) : communityThreads.length === 0 ? (
                      <Card>
                        <p className="text-sm text-slate-500">No relevant threads found.</p>
                      </Card>
                    ) : (
                      <div className="grid sm:grid-cols-2 gap-2">
                        {communityThreads.map((thread) => (
                          <Card key={thread.id} className="p-4">
                            <a
                              href={thread.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-sm font-medium text-slate-800 hover:text-orange-600 inline-flex items-start gap-1 group"
                            >
                              {thread.title}
                              <ExternalLink className="w-3 h-3 mt-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </a>
                            {thread.snippet && (
                              <p className="text-xs text-slate-500 mt-1 line-clamp-2">{thread.snippet}</p>
                            )}
                            <div className="flex items-center gap-3 mt-2">
                              <span className="text-xs font-medium text-orange-500">r/{thread.subreddit}</span>
                              <span className="text-xs text-slate-400">{thread.score} upvotes</span>
                              <span className="text-xs text-slate-400">{thread.numComments} comments</span>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </section>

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

              {/* Chase for Me */}
              <TabsContent value="chase-for-me">
                {analysis ? (
                  <ChaseForMe analysis={analysis} protocolText={protocolText} prefetchedEmails={chaseEmails} prefetchedLoading={chaseLoading} />
                ) : (
                  <SectionSkeleton rows={3} />
                )}
              </TabsContent>
            </Tabs>
          </div>
          </ErrorBoundary>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 mt-16 py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col items-center gap-3 text-sm text-slate-400">
          <a
            href="https://buymeacoffee.com/jaydata"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#FFDD00] text-slate-900 font-medium rounded-lg hover:bg-[#FFDD00]/90 transition-colors text-sm"
          >
            <span>☕</span> Buy me a coffee
          </a>
          <div>
            Fix My Lab Protocol — Built for laboratory researchers &middot;{" "}
            <a
              href="https://jaydata.bio"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-600 transition-colors"
            >
              jaydata.bio
            </a>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
