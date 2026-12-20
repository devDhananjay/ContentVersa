"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { useLocale } from "@/components/i18n/use-dictionary";
import { Button } from "@/components/ui/button";

export function PdfPagePreview({ source }: { source: Blob }) {
  const hi = useLocale() === "hi";
  const [loaded, setLoaded] = useState<{ source: Blob; pdf: PDFDocumentProxy }>();
  const [invalid, setInvalid] = useState<Blob>();
  const [position, setPosition] = useState<{ pdf: PDFDocumentProxy; page: number }>();
  const [rendered, setRendered] = useState<{ pdf: PDFDocumentProxy; page: number; failed: boolean }>();
  const host = useRef<HTMLDivElement>(null);
  const pdf = loaded?.source === source ? loaded.pdf : undefined;
  const currentPage = position?.pdf === pdf ? position?.page ?? 1 : 1;
  const currentRender = rendered?.pdf === pdf && rendered?.page === currentPage ? rendered : undefined;
  const failed = invalid === source || currentRender?.failed;

  useEffect(() => {
    let active = true;
    let loadingTask: PDFDocumentLoadingTask | undefined;

    async function load() {
      const { getDocument, GlobalWorkerOptions } = await import("pdfjs-dist/legacy/build/pdf.mjs");
      const data = new Uint8Array(await source.arrayBuffer());
      if (!active) return;
      GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
      loadingTask = getDocument({ data, isEvalSupported: false, enableXfa: false, useWasm: false, isOffscreenCanvasSupported: false });
      const document = await loadingTask.promise;
      if (active) setLoaded({ source, pdf: document });
    }

    void load().catch(() => {
      if (active) setInvalid(source);
    });
    return () => {
      active = false;
      void loadingTask?.destroy().catch(() => undefined);
    };
  }, [source]);

  useEffect(() => {
    if (!pdf || !host.current) return;
    const container = host.current;
    let active = true;
    let task: RenderTask | undefined;
    container.replaceChildren();

    async function render(document: PDFDocumentProxy) {
      const page = await document.getPage(currentPage);
      if (!active) return;
      const size = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: 1400 / Math.max(size.width, size.height) });
      const canvas = window.document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      canvas.className = "mx-auto h-auto max-h-[32rem] max-w-full rounded-lg border bg-white object-contain";
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", hi ? `PDF पेज ${currentPage}` : `PDF page ${currentPage}`);
      task = page.render({ canvas, viewport });
      await task.promise;
      if (active) {
        container.replaceChildren(canvas);
        setRendered({ pdf: document, page: currentPage, failed: false });
      }
    }

    void render(pdf).catch(() => {
      if (active) setRendered({ pdf, page: currentPage, failed: true });
    });
    return () => {
      active = false;
      task?.cancel();
      container.replaceChildren();
    };
  }, [pdf, currentPage, hi]);

  return (
    <div className="space-y-3">
      {(failed || !currentRender) && (
        <p role="status" className="text-sm text-muted-foreground">
          {failed
            ? hi ? "यह PDF प्रीव्यू में नहीं खुल सकी।" : "This PDF could not be previewed."
            : hi ? "प्रीव्यू लोड हो रहा है…" : "Loading PDF preview…"}
        </p>
      )}
      <div ref={host} />
      {pdf && pdf.numPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button type="button" variant="outline" disabled={currentPage === 1} onClick={() => setPosition({ pdf, page: currentPage - 1 })}>
            {hi ? "पिछला पेज" : "Previous page"}
          </Button>
          <span className="text-sm tabular-nums" aria-live="polite">{currentPage} / {pdf.numPages}</span>
          <Button type="button" variant="outline" disabled={currentPage >= pdf.numPages} onClick={() => setPosition({ pdf, page: currentPage + 1 })}>
            {hi ? "अगला पेज" : "Next page"}
          </Button>
        </div>
      )}
    </div>
  );
}
