"use client";

import React, { useMemo } from "react";
import { AlertTriangle, FileText, BarChart3, Camera } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { DataFile, DataInterpretation } from "@/types/diagnosis";

interface DataPlotsProps {
  dataFiles: DataFile[];
  dataInterpretations: DataInterpretation[] | null;
}

const MAX_ROWS_FOR_PLOT = 200;
const MAX_COLUMNS_FOR_PLOT = 20;

interface ParsedTable {
  headers: string[];
  rows: string[][];
}

function parseCSV(content: string): ParsedTable | null {
  const lines = content.trim().split("\n").filter((l) => l.trim());
  if (lines.length < 2) return null;

  const delimiter = lines[0].includes("\t") ? "\t" : ",";
  const headers = lines[0].split(delimiter).map((h) => h.trim().replace(/^"|"$/g, ""));
  const rows = lines.slice(1).map((line) =>
    line.split(delimiter).map((c) => c.trim().replace(/^"|"$/g, ""))
  );

  if (headers.length > MAX_COLUMNS_FOR_PLOT || rows.length > MAX_ROWS_FOR_PLOT) return null;
  return { headers, rows };
}

function isNumeric(val: string): boolean {
  if (!val || val === "" || val === "-") return false;
  return !isNaN(parseFloat(val)) && isFinite(Number(val));
}

/** Find columns that are numeric (>50% numeric values) */
function findNumericColumns(table: ParsedTable): number[] {
  return table.headers
    .map((_, colIdx) => {
      const numericCount = table.rows.filter((row) => isNumeric(row[colIdx])).length;
      return numericCount > table.rows.length * 0.5 ? colIdx : -1;
    })
    .filter((idx) => idx >= 0);
}

/** Find the best label column (first non-numeric, short values) */
function findLabelColumn(table: ParsedTable, numericCols: number[]): number {
  const nonNumeric = table.headers
    .map((_, i) => i)
    .filter((i) => !numericCols.includes(i));

  if (nonNumeric.length === 0) return -1;

  // Prefer columns with short values (likely sample names)
  for (const col of nonNumeric) {
    const avgLen =
      table.rows.reduce((sum, row) => sum + (row[col]?.length || 0), 0) / table.rows.length;
    if (avgLen < 40) return col;
  }
  return nonNumeric[0];
}

// Colour palette for bars
const COLORS = [
  "#3b82f6", "#f59e0b", "#10b981", "#ef4444", "#8b5cf6",
  "#ec4899", "#06b6d4", "#f97316", "#6366f1", "#14b8a6",
];

/** Simple SVG bar chart */
function BarChart({
  labels,
  datasets,
  title,
}: {
  labels: string[];
  datasets: { label: string; values: number[]; color: string }[];
  title: string;
}) {
  const chartWidth = 560;
  const chartHeight = 240;
  const marginLeft = 60;
  const marginBottom = 80;
  const marginTop = 10;
  const marginRight = 20;
  const plotW = chartWidth - marginLeft - marginRight;
  const plotH = chartHeight - marginBottom - marginTop;

  const allValues = datasets.flatMap((d) => d.values);
  const maxVal = Math.max(...allValues, 0) * 1.15;
  const minVal = Math.min(0, ...allValues);
  const range = maxVal - minVal || 1;

  const groupWidth = plotW / labels.length;
  const barWidth = Math.min(
    (groupWidth * 0.7) / datasets.length,
    40
  );
  const groupPad = (groupWidth - barWidth * datasets.length) / 2;

  // Y-axis ticks
  const tickCount = 5;
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) =>
    minVal + (range * i) / tickCount
  );

  return (
    <div className="space-y-2">
      <h4 className="text-xs font-semibold text-slate-600 uppercase tracking-wider">{title}</h4>
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full max-w-[560px]">
        {/* Y-axis gridlines and labels */}
        {ticks.map((tick, i) => {
          const y = marginTop + plotH - ((tick - minVal) / range) * plotH;
          return (
            <g key={i}>
              <line
                x1={marginLeft}
                y1={y}
                x2={marginLeft + plotW}
                y2={y}
                stroke="#e2e8f0"
                strokeWidth={1}
              />
              <text
                x={marginLeft - 8}
                y={y + 3}
                textAnchor="end"
                className="text-[10px] fill-slate-500"
              >
                {tick < 10 ? tick.toFixed(2) : tick < 100 ? tick.toFixed(1) : Math.round(tick)}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {datasets.map((ds, dsIdx) =>
          labels.map((_, labelIdx) => {
            const val = ds.values[labelIdx];
            if (val === undefined || isNaN(val)) return null;
            const barH = Math.abs(((val - Math.min(0, minVal)) / range) * plotH);
            const x =
              marginLeft + labelIdx * groupWidth + groupPad + dsIdx * barWidth;
            const y = marginTop + plotH - barH;
            return (
              <rect
                key={`${dsIdx}-${labelIdx}`}
                x={x}
                y={y}
                width={barWidth - 1}
                height={Math.max(barH, 1)}
                fill={ds.color}
                rx={2}
                opacity={0.85}
              >
                <title>{`${ds.label}: ${val}`}</title>
              </rect>
            );
          })
        )}

        {/* X-axis labels */}
        {labels.map((label, i) => {
          const x = marginLeft + i * groupWidth + groupWidth / 2;
          return (
            <text
              key={i}
              x={x}
              y={marginTop + plotH + 14}
              textAnchor="end"
              transform={`rotate(-35, ${x}, ${marginTop + plotH + 14})`}
              className="text-[9px] fill-slate-600"
            >
              {label.length > 18 ? label.slice(0, 16) + "..." : label}
            </text>
          );
        })}

        {/* Baseline */}
        <line
          x1={marginLeft}
          y1={marginTop + plotH}
          x2={marginLeft + plotW}
          y2={marginTop + plotH}
          stroke="#94a3b8"
          strokeWidth={1}
        />
      </svg>

      {/* Legend */}
      {datasets.length > 1 && (
        <div className="flex flex-wrap gap-3 text-xs text-slate-600">
          {datasets.map((ds, i) => (
            <span key={i} className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-sm"
                style={{ backgroundColor: ds.color }}
              />
              {ds.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** Threshold reference lines for common assays */
function getThresholdLines(header: string): { value: number; label: string; color: string }[] {
  const h = header.toLowerCase();
  if (h.includes("260/280")) {
    return [
      { value: 2.0, label: "Pure RNA (2.0)", color: "#10b981" },
      { value: 1.8, label: "Acceptable (1.8)", color: "#f59e0b" },
    ];
  }
  if (h.includes("260/230")) {
    return [{ value: 1.8, label: "Acceptable (1.8)", color: "#f59e0b" }];
  }
  if (h.includes("rin") || h.includes("rqi")) {
    return [{ value: 7.0, label: "Good quality (7.0)", color: "#10b981" }];
  }
  return [];
}

export function DataPlots({ dataFiles, dataInterpretations }: DataPlotsProps) {
  // Parse table files into charts
  const charts = useMemo(() => {
    const result: {
      fileName: string;
      charts: { title: string; labels: string[]; datasets: { label: string; values: number[]; color: string }[] }[];
    }[] = [];

    for (const file of dataFiles) {
      if (file.type !== "table") continue;
      const table = parseCSV(file.content);
      if (!table) continue;

      const numericCols = findNumericColumns(table);
      if (numericCols.length === 0) continue;

      const labelCol = findLabelColumn(table, numericCols);
      const labels = labelCol >= 0
        ? table.rows.map((row) => row[labelCol] || `Row ${table.rows.indexOf(row) + 1}`)
        : table.rows.map((_, i) => `${i + 1}`);

      const fileCharts: typeof result[0]["charts"] = [];

      // Create one chart per numeric column (max 6 charts per file)
      for (const colIdx of numericCols.slice(0, 6)) {
        const values = table.rows.map((row) => {
          const v = parseFloat(row[colIdx]);
          return isNaN(v) ? 0 : v;
        });

        fileCharts.push({
          title: table.headers[colIdx],
          labels,
          datasets: [
            {
              label: table.headers[colIdx],
              values,
              color: COLORS[numericCols.indexOf(colIdx) % COLORS.length],
            },
          ],
        });
      }

      if (fileCharts.length > 0) {
        result.push({ fileName: file.name, charts: fileCharts });
      }
    }

    return result;
  }, [dataFiles]);

  const imageFiles = dataFiles.filter((f) => f.type === "image");
  const hasData = charts.length > 0 || imageFiles.length > 0;

  if (!hasData && (!dataInterpretations || dataInterpretations.length === 0)) {
    return (
      <Card>
        <div className="text-center py-8 space-y-2">
          <BarChart3 className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm text-slate-500">
            No data files were provided. Upload CSVs, spreadsheets, or images to see visualisations here.
          </p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Data interpretations */}
      {dataInterpretations && dataInterpretations.length > 0 && (
        <div className="space-y-3">
          {dataInterpretations.map((di, i) => (
            <Card key={i}>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-500" />
                  <h4 className="text-sm font-semibold text-slate-800">{di.file}</h4>
                </div>
                <p className="text-sm text-slate-600">{di.summary}</p>
                {di.concerns.length > 0 && (
                  <div className="space-y-1">
                    {di.concerns.map((c, j) => (
                      <div key={j} className="flex items-start gap-2 text-sm">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                        <span className="text-slate-700">{c}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Charts from table data */}
      {charts.map((fileGroup, fi) => (
        <div key={fi} className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-blue-500" />
            {fileGroup.fileName}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fileGroup.charts.map((chart, ci) => (
              <Card key={ci}>
                <BarChart
                  labels={chart.labels}
                  datasets={chart.datasets}
                  title={chart.title}
                />
              </Card>
            ))}
          </div>
        </div>
      ))}

      {/* Image data files */}
      {imageFiles.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <Camera className="w-4 h-4 text-blue-500" />
            Images
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {imageFiles.map((f, i) => (
              <Card key={i}>
                <div className="space-y-2">
                  <p className="text-xs font-medium text-slate-600">{f.name}</p>
                  <img
                    src={f.content}
                    alt={f.name}
                    className="w-full rounded-lg border border-slate-200"
                  />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
