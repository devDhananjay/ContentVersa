import type { CalcMetric, VerseToolMeta } from "./verse-types";

export interface InteractiveOption {
  id: string;
  label: string;
  type: "select" | "checkbox" | "number" | "text";
  defaultValue: string | number | boolean;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
  options?: Array<{ label: string; value: string }>;
}

export interface InteractiveFileInfo {
  name: string;
  size: number;
  type: string;
  headerText?: string;
}

export interface InteractiveOutput {
  outputText?: string;
  metrics?: CalcMetric[];
  breakdown?: Array<{ label: string; value: string }>;
  previewSvg?: string;
  downloadFileName?: string;
  downloadMime?: string;
  note?: string;
  error?: string;
}

export interface InteractiveContext {
  input: string;
  secondaryInput: string;
  options: Record<string, string | number | boolean>;
  fileInfo?: InteractiveFileInfo;
}

export interface InteractiveToolDef extends VerseToolMeta {
  kind: "interactive";
  inputLabel: string;
  inputPlaceholder: string;
  defaultInput: string;
  exampleInput?: string;
  secondaryInputLabel?: string;
  secondaryInputPlaceholder?: string;
  defaultSecondaryInput?: string;
  acceptFile?: string;
  supportsTonePlayer?: boolean;
  options?: InteractiveOption[];
  process: (ctx: InteractiveContext) => InteractiveOutput | Promise<InteractiveOutput>;
}
