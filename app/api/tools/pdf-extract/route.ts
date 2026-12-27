import { NextResponse } from "next/server";
import { isToolActive } from "@/lib/tools/feature-flags";
import { extractSelectablePdfText, PdfInputError } from "@/lib/tools/pdf-extract-engine";
import { checkRateLimitAsync, clientIpFromRequest } from "@/lib/tools/rate-limit";

const MAX_BYTES = 10 * 1024 * 1024;
const MAX_REQUEST_BYTES = MAX_BYTES + 256 * 1024;
const MAX_CONCURRENT_EXTRACTIONS = 2;
let activeExtractions = 0;

export async function POST(req: Request) {
  if (!(await isToolActive("docverse", "pdf-text-extract"))) {
    return NextResponse.json({ error: "PDF Text Extractor is currently disabled." }, { status: 503 });
  }

  const ip = clientIpFromRequest(req);
  const limit = await checkRateLimitAsync(`pdf-extract:${ip}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many PDF extraction requests. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } },
    );
  }

  const contentLength = Number(req.headers.get("content-length") || 0);
  if (contentLength > MAX_REQUEST_BYTES) {
    return NextResponse.json({ error: "Upload exceeds the 10 MB limit." }, { status: 413 });
  }

  if (activeExtractions >= MAX_CONCURRENT_EXTRACTIONS) {
    return NextResponse.json(
      { error: "PDF extraction is busy. Try again in a few seconds." },
      { status: 503, headers: { "Retry-After": "5" } },
    );
  }
  activeExtractions += 1;
  const startedAt = performance.now();

  try {
    const formData = await req.formData().catch(() => null);
    const file = formData?.get("file");
    if (!(file instanceof File) || !file.size) {
      return NextResponse.json({ error: "Choose a PDF file." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "Choose a PDF up to 10 MB." }, { status: 413 });
    }
    const header = await file.slice(0, 5).text();
    if (header !== "%PDF-") {
      return NextResponse.json({ error: "Choose a valid PDF file." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await extractSelectablePdfText(buffer);
    if (!result) {
      return NextResponse.json(
        { error: "No selectable text was found. Scanned image-only PDFs require OCR and cannot be extracted here." },
        { status: 422 },
      );
    }

    return NextResponse.json({ text: result.text, pages: result.pages }, {
      headers: {
        "Cache-Control": "no-store",
        "Server-Timing": `pdf-extract;dur=${Math.round(performance.now() - startedAt)}`,
      },
    });
  } catch (err) {
    if (err instanceof PdfInputError) {
      return NextResponse.json({ error: err.message }, { status: 422 });
    }
    return NextResponse.json({ error: "The PDF could not be processed." }, { status: 500 });
  } finally {
    activeExtractions -= 1;
  }
}
