export interface PubMedArticle {
  pmid: string;
  title: string;
  authors: string[];
  journal: string;
  year: string;
  abstract: string;
  doi: string;
  url: string;
}

export interface LiteratureResult {
  articles: PubMedArticle[];
  searchQueries: string[];
  relevanceNotes: string[];
}

export type LiteratureStatus = "idle" | "loading" | "complete" | "error";
