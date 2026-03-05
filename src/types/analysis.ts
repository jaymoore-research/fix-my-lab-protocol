export interface ProtocolStep {
  number: number;
  description: string;
  purpose?: string;
  duration?: string;
  temperature?: string;
  reagents?: string[];
}

export interface ProtocolIssue {
  severity: "critical" | "warning" | "info";
  step?: number;
  description: string;
  suggestion: string;
  excerpt?: string;
  replacement?: string;
}

export interface ProtocolOptimization {
  step?: number;
  description: string;
  impact: string;
  excerpt?: string;
  replacement?: string;
}

export interface TextAnnotation {
  startIndex: number;
  endIndex: number;
  severity: "critical" | "warning" | "info" | "optimization";
  description: string;
  suggestion: string;
  replacement?: string;
}

export interface ProtocolReference {
  title: string;
  relevance: string;
  protocolExcerpt?: string;
  searchQuery?: string;
}

export interface ReagentProduct {
  name: string;
  supplier: string;
  catalogNumber: string;
  purpose: string;
  storageConditions?: string;
  hazards?: string;
}

export interface ReagentProductInfo {
  catalogNumber: string;
  productUrl: string;
  description: string;
  imageUrl: string | null;
  specSheetUrl: string | null;
}

export interface AnalysisResult {
  protocolTitle: string;
  summary: string;
  steps: ProtocolStep[];
  issues: ProtocolIssue[];
  optimizations: ProtocolOptimization[];
  improvedProtocol: string;
  references: ProtocolReference[];
  reagentProducts?: ReagentProduct[];
}

export interface LiteratureArticle {
  pmid: string;
  title: string;
  authors: string[];
  journal: string;
  pubDate: string;
  doi?: string;
  abstract?: string;
}

export type AnalysisStatus = "idle" | "streaming" | "complete" | "error";
