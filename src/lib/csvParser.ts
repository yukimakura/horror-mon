import Papa from "papaparse";
import type { HorrorMonMetadata } from "../types";

const META_START = "===HORRORMON_META_START===";
const META_END = "===HORRORMON_META_END===";

export interface CsvParseResult {
  frames: Record<string, number>[];
  keypointNames: string[];
  metadata: HorrorMonMetadata | null;
}

export function parseCsvContent(content: string): CsvParseResult {
  let metadata: HorrorMonMetadata | null = null;
  let csvContent = content;

  const startIdx = content.indexOf(META_START);
  const endIdx = content.indexOf(META_END);
  if (startIdx !== -1 && endIdx !== -1) {
    const metaJson = content
      .substring(startIdx + META_START.length, endIdx)
      .trim();
    try {
      metadata = JSON.parse(metaJson) as HorrorMonMetadata;
    } catch {
      console.warn("Failed to parse embedded metadata JSON");
    }
    csvContent = content.substring(endIdx + META_END.length).trim();
  }

  const result = Papa.parse<Record<string, string>>(csvContent, {
    header: true,
    skipEmptyLines: true,
  });

  const headers = result.meta.fields ?? [];

  const frames = result.data.map((row) => {
    const frame: Record<string, number> = {};
    for (const key of headers) {
      frame[key] = parseFloat(row[key]) || 0;
    }
    return frame;
  });

  const keypointNames = headers
    .filter((h) => h.endsWith("_X"))
    .map((h) => h.slice(0, -2));

  return { frames, keypointNames, metadata };
}
