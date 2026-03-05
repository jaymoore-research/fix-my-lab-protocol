export interface DataFile {
  name: string;
  type: "table" | "image" | "text";
  /** For tables/text: extracted string content. For images: base64 data URL. */
  content: string;
  mimeType?: string;
}

export interface DataInterpretation {
  file: string;
  summary: string;
  concerns: string[];
}

export interface DiagnosedProblem {
  title: string;
  evidence: string;
  likelyCause: string;
  severity: "high" | "medium" | "low";
  relatedProtocolStep: number | null;
  excerpt?: string;
  replacement?: string;
}

export interface PossibleSolution {
  problem: string;
  solutions: string[];
  protocolChanges: string | null;
}
