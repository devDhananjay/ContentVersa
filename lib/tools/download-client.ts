"use client";

import { toast } from "sonner";

export const TOOL_DOWNLOAD_REQUIRED = "cv-tool-download-sign-in";
export const TOOL_DOWNLOAD_RESUME = "resumeDownload";

export type ToolDownload = { blob: Blob; filename: string };
export type PendingToolDownload = ToolDownload & { id: string; route: string; expiresAt: number };
type StoredDownload = Omit<PendingToolDownload, "blob"> & { bytes: ArrayBuffer; mime: string };

export function saveToolDownload({ blob, filename }: ToolDownload) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export async function authorizeToolDownload(resume = false) {
  const response = await fetch("/api/tools/download-access", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ resume }),
  });
  const result = await response.json();
  if (response.status === 403 && result.signInRequired === true) return false;
  if (!response.ok || result.allowed !== true) throw new Error("Download access unavailable");
  return true;
}

export async function requestToolDownload(source: Blob | string, filename: string): Promise<boolean> {
  const hi = window.location.pathname.startsWith("/hi/");
  try {
    const blob = typeof source === "string" ? await fetch(source).then((response) => {
      if (!response.ok) throw new Error("Result unavailable");
      return response.blob();
    }) : source;
    if (blob.size === 0) throw new Error("Result unavailable");
    const file = { blob, filename };
    const allowed = await authorizeToolDownload();
    if (!allowed) {
      window.dispatchEvent(new CustomEvent<ToolDownload>(TOOL_DOWNLOAD_REQUIRED, { detail: file }));
      return false;
    }
    saveToolDownload(file);
    return true;
  } catch {
    toast.error(hi ? "डाउनलोड शुरू नहीं हुआ। फिर कोशिश करें।" : "Could not start the download. Try again.");
    return false;
  }
}

async function withPendingStore<T>(mode: IDBTransactionMode, operation: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("contentverse-tool-downloads", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("pending", { keyPath: "id" });
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
  try {
    return await new Promise((resolve, reject) => {
      const transaction = db.transaction("pending", mode);
      const result = operation(transaction.objectStore("pending"));
      transaction.oncomplete = () => resolve(result.result);
      transaction.onabort = () => reject(transaction.error);
    });
  } finally {
    db.close();
  }
}

export async function storePendingToolDownload(file: ToolDownload, route: string): Promise<string> {
  const id = crypto.randomUUID();
  const bytes = await file.blob.arrayBuffer();
  const dbResult = await withPendingStore("readwrite", (store) => {
    const cursor = store.openCursor();
    cursor.onsuccess = () => {
      const row = cursor.result;
      if (!row) return;
      if (row.value.expiresAt <= Date.now()) row.delete();
      row.continue();
    };
    return store.put({ filename: file.filename, bytes, mime: file.blob.type, id, route, expiresAt: Date.now() + 30 * 60_000 } satisfies StoredDownload);
  });
  return String(dbResult);
}

export async function getPendingToolDownload(id: string): Promise<PendingToolDownload | undefined> {
  const saved = await withPendingStore<StoredDownload | undefined>("readonly", (store) => store.get(id));
  if (!saved) return;
  const { bytes, mime, ...details } = saved;
  return { ...details, blob: new Blob([bytes], { type: mime }) };
}

export function deletePendingToolDownload(id: string) {
  return withPendingStore("readwrite", (store) => store.delete(id));
}
