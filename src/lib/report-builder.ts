import type { AnalysisReportData, DiagnosisReportData } from "@/types/report";

export function buildAnalysisReport(data: AnalysisReportData): string {
  const lines: string[] = [];

  lines.push(`# ${data.protocolTitle}`);
  lines.push("");
  lines.push(data.summary);
  lines.push("");

  // Steps
  if (data.steps.length > 0) {
    lines.push("## Protocol Steps");
    lines.push("");
    for (const step of data.steps) {
      let line = `${step.number}. ${step.description}`;
      const details: string[] = [];
      if (step.duration) details.push(`Duration: ${step.duration}`);
      if (step.temperature) details.push(`Temperature: ${step.temperature}`);
      if (step.reagents?.length) details.push(`Reagents: ${step.reagents.join(", ")}`);
      if (details.length > 0) line += ` *(${details.join(" | ")})*`;
      lines.push(line);
    }
    lines.push("");
  }

  // Issues
  if (data.issues.length > 0) {
    lines.push("## Issues Found");
    lines.push("");
    lines.push("| Severity | Step | Description | Suggestion |");
    lines.push("|----------|------|-------------|------------|");
    for (const issue of data.issues) {
      const sev = issue.severity.charAt(0).toUpperCase() + issue.severity.slice(1);
      const step = issue.step ? `Step ${issue.step}` : "General";
      lines.push(`| **${sev}** | ${step} | ${issue.description} | ${issue.suggestion} |`);
    }
    lines.push("");
  }

  // Optimizations
  if (data.optimizations.length > 0) {
    lines.push("## Optimizations");
    lines.push("");
    for (const opt of data.optimizations) {
      const step = opt.step ? ` (Step ${opt.step})` : "";
      lines.push(`- **${opt.description}**${step} — ${opt.impact}`);
    }
    lines.push("");
  }

  // Improved Protocol
  if (data.improvedProtocol) {
    lines.push("## Improved Protocol");
    lines.push("");
    lines.push(data.improvedProtocol);
    lines.push("");
  }

  // Reagents
  if (data.reagentProducts.length > 0) {
    lines.push("## Reagents & Products");
    lines.push("");
    lines.push("| Reagent | Supplier | Catalogue # | Purpose | Storage | Hazards |");
    lines.push("|---------|----------|-------------|---------|---------|---------|");
    for (const r of data.reagentProducts) {
      lines.push(
        `| ${r.name} | ${r.supplier} | ${r.catalogNumber} | ${r.purpose} | ${r.storageConditions || "—"} | ${r.hazards || "—"} |`
      );
    }
    lines.push("");
  }

  // References
  if (data.references.length > 0) {
    lines.push("## References");
    lines.push("");
    for (const ref of data.references) {
      lines.push(`- **${ref.title}** — ${ref.relevance}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

export function buildDiagnosisReport(data: DiagnosisReportData): string {
  const lines: string[] = [];

  lines.push(`# Experiment Report: ${data.protocolTitle}`);
  lines.push("");

  // Experiment Summary
  if (data.experimentSummary) {
    lines.push("## Summary of What Happened");
    lines.push("");
    lines.push(data.experimentSummary);
    lines.push("");
  }

  // Data Review
  if (data.dataInterpretations.length > 0) {
    lines.push("## Data Review");
    lines.push("");
    for (const di of data.dataInterpretations) {
      lines.push(`### ${di.file}`);
      lines.push("");
      lines.push(di.summary);
      if (di.concerns.length > 0) {
        lines.push("");
        lines.push("**Concerns:**");
        for (const c of di.concerns) {
          lines.push(`- ${c}`);
        }
      }
      lines.push("");
    }
  }

  // Problems
  if (data.diagnosedProblems.length > 0) {
    lines.push("## Evaluation");
    lines.push("");
    for (const prob of data.diagnosedProblems) {
      const sev = prob.severity.charAt(0).toUpperCase() + prob.severity.slice(1);
      const step = prob.relatedProtocolStep ? ` (Step ${prob.relatedProtocolStep})` : "";
      lines.push(`### [${sev}] ${prob.title}${step}`);
      lines.push("");
      lines.push(`**Evidence:** ${prob.evidence}`);
      lines.push("");
      lines.push(`**Likely cause:** ${prob.likelyCause}`);
      lines.push("");
    }
  }

  // Solutions
  if (data.possibleSolutions.length > 0) {
    lines.push("## Solutions");
    lines.push("");
    for (const sol of data.possibleSolutions) {
      lines.push(`### ${sol.problem}`);
      lines.push("");
      for (const s of sol.solutions) {
        lines.push(`- ${s}`);
      }
      if (sol.protocolChanges) {
        lines.push("");
        lines.push(`> **Protocol change:** ${sol.protocolChanges}`);
      }
      lines.push("");
    }
  }

  // Updated Protocol
  if (data.updatedProtocol) {
    lines.push("## Updated Protocol");
    lines.push("");
    lines.push(data.updatedProtocol);
    lines.push("");
  }

  return lines.join("\n");
}
