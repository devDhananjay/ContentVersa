"use client";

import type { CalcField } from "@/lib/tools/verse-types";

const CALC_STATE_KEY = "cv.workflow.calc.v1";
const WORKFLOW_TTL_MS = 15 * 60 * 1000;
const FILE_DB_NAME = "cv-workflow-files";
const FILE_STORE_NAME = "handoff";
const FILE_RECORD_KEY = "latest";
const MAX_HANDOFF_BYTES = 25 * 1024 * 1024;

type StoredCalcWorkflow = {
  sourceSlug: string;
  savedAt: number;
  canonical: Record<string, string | number | boolean>;
};

export type StoredFileWorkflow = {
  name: string;
  type: string;
  size: number;
  sourcePath: string;
  savedAt: number;
  blob: Blob;
};

const FIELD_CANONICAL_GROUPS: Record<string, string[]> = {
  principal: ["principal", "loanAmount", "amount", "investment", "deposit", "corpus"],
  annualRate: ["annualRate", "rate", "interestRate", "ratePct", "expectedReturn", "returnRate"],
  tenureMonths: ["tenureMonths", "months"],
  tenureYears: ["tenureYears", "years", "tenure"],
  annualSalary: ["annualSalary", "ctc", "annualCtc", "grossSalary", "annualIncome", "income"],
  monthlySalary: ["monthlySalary", "monthlyIncome", "basicSalary"],
  marksObtained: ["marksObtained", "obtainedMarks", "scoredMarks"],
  totalMarks: ["totalMarks", "maxMarks"],
};

function toCanonicalKey(fieldId: string): string | null {
  const lower = fieldId.toLowerCase();
  for (const [canonical, aliases] of Object.entries(FIELD_CANONICAL_GROUPS)) {
    if (aliases.some((alias) => alias.toLowerCase() === lower)) {
      return canonical;
    }
  }
  return null;
}

export function saveWorkflowCalcState(
  sourceSlug: string,
  values: Record<string, string | number | boolean>
): void {
  if (typeof window === "undefined") return;
  const canonical: Record<string, string | number | boolean> = {};
  for (const [key, val] of Object.entries(values)) {
    const mapped = toCanonicalKey(key);
    if (mapped && val !== "" && val !== undefined) {
      canonical[mapped] = val;
    }
  }
  if (!Object.keys(canonical).length) return;
  try {
    const payload: StoredCalcWorkflow = {
      sourceSlug,
      savedAt: Date.now(),
      canonical,
    };
    window.sessionStorage.setItem(CALC_STATE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore restricted storage contexts.
  }
}

export function readWorkflowCalcPrefill(
  currentSlug: string,
  fields: CalcField[]
): { sourceSlug: string; values: Record<string, string | number | boolean> } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(CALC_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredCalcWorkflow;
    if (!parsed || typeof parsed !== "object" || parsed.sourceSlug === currentSlug) return null;
    if (Date.now() - Number(parsed.savedAt || 0) > WORKFLOW_TTL_MS) {
      window.sessionStorage.removeItem(CALC_STATE_KEY);
      return null;
    }
    const out: Record<string, string | number | boolean> = {};
    for (const field of fields) {
      const canonical = toCanonicalKey(field.id);
      if (!canonical || !(canonical in parsed.canonical)) continue;
      const candidate = parsed.canonical[canonical];
      if (field.type === "number" && typeof candidate === "number" && Number.isFinite(candidate)) {
        if ((field.min == null || candidate >= field.min) && (field.max == null || candidate <= field.max)) {
          out[field.id] = candidate;
        }
      } else if (field.type === "text" && typeof candidate === "string") {
        out[field.id] = candidate;
      }
    }
    if (!Object.keys(out).length) return null;
    return { sourceSlug: parsed.sourceSlug, values: out };
  } catch {
    return null;
  }
}

export function clearWorkflowCalcState(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(CALC_STATE_KEY);
  } catch {
    // ignore
  }
}

function openFileDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(FILE_DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(FILE_STORE_NAME)) {
          db.createObjectStore(FILE_STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveWorkflowFile(
  file: Blob,
  meta: { name: string; type: string; sourcePath: string }
): Promise<void> {
  if (file.size <= 0 || file.size > MAX_HANDOFF_BYTES) return;
  const db = await openFileDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(FILE_STORE_NAME, "readwrite");
      const record: StoredFileWorkflow = {
        name: meta.name,
        type: meta.type || file.type || "application/octet-stream",
        size: file.size,
        sourcePath: meta.sourcePath,
        savedAt: Date.now(),
        blob: file,
      };
      tx.objectStore(FILE_STORE_NAME).put(record, FILE_RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

function matchesAccept(file: Pick<StoredFileWorkflow, "name" | "type">, accept?: string): boolean {
  if (!accept) return true;
  const tokens = accept.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
  if (!tokens.length) return true;
  const mime = (file.type || "").toLowerCase();
  const ext = file.name.includes(".") ? `.${file.name.split(".").pop()?.toLowerCase()}` : "";
  return tokens.some((token) => {
    if (token === mime || (ext && token === ext)) return true;
    if (token.endsWith("/*")) return mime.startsWith(token.slice(0, -1));
    return false;
  });
}

export async function readWorkflowFile(accept?: string, currentPath?: string): Promise<StoredFileWorkflow | null> {
  const db = await openFileDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(FILE_STORE_NAME, "readonly");
      const req = tx.objectStore(FILE_STORE_NAME).get(FILE_RECORD_KEY);
      req.onsuccess = () => {
        const record = req.result as StoredFileWorkflow | undefined;
        db.close();
        if (!record || Date.now() - Number(record.savedAt || 0) > WORKFLOW_TTL_MS) {
          resolve(null);
          return;
        }
        if (currentPath && record.sourcePath === currentPath) {
          resolve(null);
          return;
        }
        if (!matchesAccept(record, accept)) {
          resolve(null);
          return;
        }
        resolve(record);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function clearWorkflowFile(): Promise<void> {
  const db = await openFileDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(FILE_STORE_NAME, "readwrite");
      tx.objectStore(FILE_STORE_NAME).delete(FILE_RECORD_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}
