"use client";

import { AnimatePresence, motion } from "framer-motion";
import { StreamingIndicator } from "./StreamingIndicator";
import { ResultSection } from "./ResultSection";
import { IssuesResults } from "./IssuesResults";
import { OptimizationsResults } from "./OptimizationsResults";
import { ReferencesResults } from "./ReferencesResults";
import { LiteratureResults } from "./LiteratureResults";
import { PremiumTeaser } from "./PremiumTeaser";
import type { AnalysisResult, AnalysisStatus, LiteratureArticle } from "@/types/analysis";

type LiteratureStatus = "idle" | "loading" | "complete" | "error";

interface ResultsContainerProps {
  analysisResult: AnalysisResult | null;
  analysisStatus: AnalysisStatus;
  literatureArticles?: LiteratureArticle[];
  literatureStatus?: LiteratureStatus;
}

function worstIssueSeverity(
  issues: { severity: "critical" | "warning" | "info" }[]
): "critical" | "warning" | "info" | "pass" {
  if (issues.some((i) => i.severity === "critical")) return "critical";
  if (issues.some((i) => i.severity === "warning")) return "warning";
  if (issues.some((i) => i.severity === "info")) return "info";
  return "pass";
}

const fadeIn = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.3 },
};

export function ResultsContainer({
  analysisResult,
  analysisStatus,
  literatureArticles = [],
  literatureStatus = "idle",
}: ResultsContainerProps) {
  const isStreaming = analysisStatus === "streaming";
  const showAnalysis =
    analysisStatus === "streaming" || analysisStatus === "complete";
  const showLiterature =
    literatureStatus === "loading" || literatureStatus === "complete";

  if (analysisStatus === "idle" && literatureStatus === "idle") {
    return null;
  }

  return (
    <div className="space-y-4">
      {isStreaming && <StreamingIndicator />}

      <AnimatePresence mode="popLayout">
        {showAnalysis && (
          <motion.div key="issues" {...fadeIn} className="space-y-4">
            <ResultSection
              title="Issues"
              status={analysisStatus}
              itemCount={analysisResult?.issues.length}
              severity={
                analysisResult
                  ? worstIssueSeverity(analysisResult.issues)
                  : undefined
              }
            >
              {analysisResult && (
                <IssuesResults issues={analysisResult.issues} />
              )}
            </ResultSection>
          </motion.div>
        )}

        {showAnalysis && (
          <motion.div key="optimizations" {...fadeIn} className="space-y-4">
            <ResultSection
              title="Optimizations"
              status={analysisStatus}
              itemCount={analysisResult?.optimizations.length}
              severity={
                analysisResult && analysisResult.optimizations.length > 0
                  ? "info"
                  : "pass"
              }
            >
              {analysisResult && (
                <OptimizationsResults
                  optimizations={analysisResult.optimizations}
                />
              )}
            </ResultSection>
          </motion.div>
        )}

        {showAnalysis && (
          <motion.div key="references" {...fadeIn} className="space-y-4">
            <ResultSection
              title="References"
              status={analysisStatus}
              itemCount={analysisResult?.references.length}
              severity="info"
            >
              {analysisResult && (
                <ReferencesResults references={analysisResult.references} />
              )}
            </ResultSection>
          </motion.div>
        )}

        {showLiterature && (
          <motion.div key="literature" {...fadeIn} className="space-y-4">
            <ResultSection
              title="Related Literature"
              status={literatureStatus === "loading" ? "loading" : literatureStatus}
              itemCount={literatureArticles.length}
              severity="info"
            >
              <LiteratureResults articles={literatureArticles} />
            </ResultSection>
          </motion.div>
        )}

        {(analysisStatus === "complete" || literatureStatus === "complete") && (
          <motion.div key="premium" {...fadeIn}>
            <PremiumTeaser />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
