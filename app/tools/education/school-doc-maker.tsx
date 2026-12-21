"use client";

import { waitForToolPaint } from "@/lib/tools/use-tool-action";

import { GlassSelect } from "@/components/ui/glass-select";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const SCHOOL_DOCS = [
  "Report Card",
  "Marksheet",
  "School Timetable",
  "Class Attendance Sheet",
  "School Fee Receipt",
  "Student Achievement Certificate",
  "Bonafide Certificate Template",
  "Lesson Plan",
  "Practice Worksheet",
  "Question Paper",
  "Class Seating Plan",
  "Examination Schedule",
  "School Admission Form Template",
  "Student ID Card Template",
  "Parent-Teacher Meeting Schedule",
] as const;

export function SchoolDocMaker() {
  const [docType, setDocType] = useState<string>("Report Card");
  const [schoolName, setSchoolName] = useState("Vidya Public School");
  const [classTerm, setClassTerm] = useState("Class X-A · Term 2026-27");
  const [subjectOrStudent, setSubjectOrStudent] = useState("Aarav Sharma (Roll No. 14)");
  const [bodyText, setBodyText] = useState(
    "Mathematics: 92/100\nScience: 89/100\nEnglish: 86/100\nSocial Studies: 88/100\nHindi: 90/100\nRemarks: Consistent academic performance.",
  );
  const [busy, setBusy] = useState(false);

  async function exportPdf() {
    setBusy(true);
    try {
      await waitForToolPaint();
      const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
      const pdf = await PDFDocument.create();
      let page = pdf.addPage([595.28, 841.89]);
      const font = await pdf.embedFont(StandardFonts.Helvetica);
      const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
      const clean = (s: string) => s.replace(/₹/g, "Rs. ").replace(/[\r\n]+/g, " ").replace(/[^\x20-\x7E]/g, " ");
      let y = 790;
      page.drawText(clean(schoolName.toUpperCase()), { x: 48, y, size: 16, font: bold, color: rgb(0.1, 0.2, 0.45) });
      y -= 22;
      page.drawText(clean(docType), { x: 48, y, size: 13, font: bold });
      y -= 18;
      page.drawText(clean(`${classTerm} | ${subjectOrStudent}`), { x: 48, y, size: 10, font });
      y -= 12;
      page.drawLine({ start: { x: 48, y }, end: { x: 547, y }, thickness: 1, color: rgb(0.8, 0.8, 0.85) });
      y -= 24;
      for (const line of bodyText.split(/\r?\n/)) {
        if (y < 90) {
          page = pdf.addPage([595.28, 841.89]);
          y = 790;
        }
        page.drawText(clean(line), { x: 48, y, size: 10.5, font });
        y -= 18;
      }
      page.drawText("Authorized Signatory", { x: 420, y: 70, size: 10, font: bold });
      const bytes = new Uint8Array(await pdf.save({ useObjectStreams: false }));
      const url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${docType.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm font-medium">
            <span>Template Type</span>
            <GlassSelect value={docType} onChange={(e) => setDocType(e.target.value)} className="h-10 w-full px-3 text-sm">
              {SCHOOL_DOCS.map((d) => <option key={d} value={d}>{d}</option>)}
            </GlassSelect>
          </label>
          <label className="space-y-1 text-sm font-medium">
            <span>School / Institution Name</span>
            <Input value={schoolName} onChange={(e) => setSchoolName(e.target.value)} />
          </label>
          <label className="space-y-1 text-sm font-medium">
            <span>Class / Academic Term / Date</span>
            <Input value={classTerm} onChange={(e) => setClassTerm(e.target.value)} />
          </label>
          <label className="space-y-1 text-sm font-medium">
            <span>Student / Teacher / Paper Title</span>
            <Input value={subjectOrStudent} onChange={(e) => setSubjectOrStudent(e.target.value)} />
          </label>
        </div>
        <label className="block space-y-1 text-sm font-medium">
          <span>Document Rows / Questions / Schedule Lines</span>
          <textarea rows={8} value={bodyText} onChange={(e) => setBodyText(e.target.value)} className="w-full rounded-md border bg-background p-3 text-sm" />
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => window.print()}>Print template</Button>
          <Button type="button" loading={busy} onClick={exportPdf} disabled={busy}>{busy ? "Exporting..." : "Download PDF"}</Button>
        </div>
      </CardContent>
    </Card>
  );
}
