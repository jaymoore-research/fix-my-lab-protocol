import type { ProtocolStep, ProtocolIssue, ProtocolOptimization, ProtocolReference, ReagentProduct } from "./analysis";
import type { DataInterpretation, DiagnosedProblem, PossibleSolution } from "./diagnosis";

export interface AnalysisReportData {
  source: "analysis";
  protocolTitle: string;
  summary: string;
  steps: ProtocolStep[];
  issues: ProtocolIssue[];
  optimizations: ProtocolOptimization[];
  improvedProtocol: string;
  references: ProtocolReference[];
  reagentProducts: ReagentProduct[];
}

export interface DiagnosisReportData {
  source: "diagnosis";
  protocolTitle: string;
  experimentSummary: string;
  dataInterpretations: DataInterpretation[];
  diagnosedProblems: DiagnosedProblem[];
  possibleSolutions: PossibleSolution[];
  updatedProtocol: string;
}

export type ReportData = AnalysisReportData | DiagnosisReportData;
