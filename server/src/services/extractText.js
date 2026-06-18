import path from "path";
import mammoth from "mammoth";
import ExcelJS from "exceljs";
import { PDFParse } from "pdf-parse";

/** Thrown when a file can't be parsed or its type isn't supported. */
export class ExtractError extends Error {}

const SUPPORTED = new Set([".txt", ".md", ".pdf", ".docx", ".xlsx"]);

export function isSupported(filename) {
  return SUPPORTED.has(path.extname(filename || "").toLowerCase());
}

/**
 * Extract plain text from an uploaded file buffer, locally (Zone 1 — no external
 * calls). Dispatches by extension. Returns `{ text, sourceFormat }`.
 */
export async function extractText(buffer, filename) {
  const ext = path.extname(filename || "").toLowerCase();
  switch (ext) {
    case ".txt":
    case ".md":
      return { text: buffer.toString("utf8"), sourceFormat: ext.slice(1) };
    case ".pdf":
      return { text: await extractPdf(buffer), sourceFormat: "pdf" };
    case ".docx":
      return { text: await extractDocx(buffer), sourceFormat: "docx" };
    case ".xlsx":
      return { text: await extractXlsx(buffer), sourceFormat: "xlsx" };
    default:
      throw new ExtractError(`Unsupported file type: ${ext || "(none)"}`);
  }
}

async function extractPdf(buffer) {
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText();
    return result.text || "";
  } catch (err) {
    throw new ExtractError(`Failed to parse PDF: ${err.message}`);
  } finally {
    if (typeof parser.destroy === "function") await parser.destroy();
  }
}

async function extractDocx(buffer) {
  try {
    const { value } = await mammoth.extractRawText({ buffer });
    return value || "";
  } catch (err) {
    throw new ExtractError(`Failed to parse DOCX: ${err.message}`);
  }
}

async function extractXlsx(buffer) {
  try {
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buffer);
    const parts = [];
    wb.eachSheet((sheet) => {
      parts.push(`# ${sheet.name}`);
      sheet.eachRow({ includeEmpty: false }, (row) => {
        const cells = [];
        row.eachCell({ includeEmpty: false }, (cell) => cells.push(cellToText(cell.value)));
        if (cells.length) parts.push(cells.join(", "));
      });
    });
    return parts.join("\n");
  } catch (err) {
    throw new ExtractError(`Failed to parse XLSX: ${err.message}`);
  }
}

// ExcelJS cell values can be primitives, rich-text objects, formula results, or links.
function cellToText(value) {
  if (value == null) return "";
  if (typeof value === "object") {
    if (Array.isArray(value.richText)) return value.richText.map((r) => r.text).join("");
    if (value.text != null) return String(value.text);
    if (value.result != null) return String(value.result);
    if (value.hyperlink) return String(value.hyperlink);
    if (value instanceof Date) return value.toISOString();
    return JSON.stringify(value);
  }
  return String(value);
}
