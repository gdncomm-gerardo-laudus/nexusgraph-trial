import { describe, it, expect } from "@jest/globals";
import ExcelJS from "exceljs";
import { extractText, isSupported, ExtractError } from "./extractText.js";

// Note: .pdf and .docx extraction is exercised in the manual end-to-end step
// (no straightforward way to synthesize valid fixtures here without extra deps).
// .xlsx is round-tripped below using exceljs itself.

describe("isSupported", () => {
  it("accepts the allowed extensions and rejects others", () => {
    for (const f of ["a.txt", "a.md", "a.pdf", "a.docx", "a.xlsx", "A.PDF"]) {
      expect(isSupported(f)).toBe(true);
    }
    for (const f of ["a.exe", "a.csv", "a", ""]) {
      expect(isSupported(f)).toBe(false);
    }
  });
});

describe("extractText", () => {
  it("reads .txt as utf8", async () => {
    const { text, sourceFormat } = await extractText(Buffer.from("hello payments"), "note.txt");
    expect(text).toBe("hello payments");
    expect(sourceFormat).toBe("txt");
  });

  it("reads .md as utf8", async () => {
    const { text, sourceFormat } = await extractText(Buffer.from("# Title\n\nBody"), "doc.md");
    expect(text).toContain("# Title");
    expect(sourceFormat).toBe("md");
  });

  it("extracts cell text from .xlsx", async () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("Sheet1");
    ws.addRow(["Region", "Revenue"]);
    ws.addRow(["APAC", 1200]);
    const buffer = Buffer.from(await wb.xlsx.writeBuffer());

    const { text, sourceFormat } = await extractText(buffer, "data.xlsx");
    expect(sourceFormat).toBe("xlsx");
    expect(text).toContain("Region");
    expect(text).toContain("APAC");
    expect(text).toContain("1200");
  });

  it("throws ExtractError for unsupported file types", async () => {
    await expect(extractText(Buffer.from("x"), "malware.exe")).rejects.toThrow(ExtractError);
  });
});
