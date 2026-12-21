let finishPreviousPrint: (() => void) | undefined;

export async function printDocument(paper: HTMLElement, title: string) {
  finishPreviousPrint?.();
  const stage = document.createElement("div");
  stage.className = "cv-document-print";
  stage.setAttribute("aria-hidden", "true");
  stage.append(paper.cloneNode(true));
  document.body.append(stage);
  const previousTitle = document.title;
  function finishPrint() {
    stage.remove();
    document.title = previousTitle;
    window.removeEventListener("afterprint", finishPrint);
    finishPreviousPrint = undefined;
  }
  finishPreviousPrint = finishPrint;
  try {
    await Promise.all(Array.from(stage.querySelectorAll("img"), (image) => image.decode()));
    if (!stage.isConnected) return;
    document.title = title;
    window.addEventListener("afterprint", finishPrint, { once: true });
    window.print();
  } catch (error) {
    if (stage.isConnected) finishPrint();
    throw error;
  }
}

export function downloadText(text: string, filename: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
