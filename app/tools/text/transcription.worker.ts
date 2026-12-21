import { env, pipeline, type AutomaticSpeechRecognitionPipeline } from "@huggingface/transformers";

env.allowLocalModels = false;

const wasm = env.backends.onnx.wasm;
if (wasm) {
  wasm.numThreads = 1;
  wasm.wasmPaths = {
    wasm: new URL("../../../node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.wasm", import.meta.url).href,
    mjs: new URL("../../../node_modules/@huggingface/transformers/dist/ort-wasm-simd-threaded.jsep.mjs", import.meta.url).href,
  };
}

let model: Promise<AutomaticSpeechRecognitionPipeline> | undefined;

self.onmessage = async ({ data }: MessageEvent<{ samples: Float32Array; language: string }>) => {
  try {
    self.postMessage({ state: "loading" });
    model ??= pipeline("automatic-speech-recognition", "onnx-community/whisper-tiny", {
      revision: "ff4177021cc41f7db950912b73ea4fdf7d01d8e7",
      device: "wasm",
      dtype: "q8",
      progress_callback: (event) => {
        if (event.status === "progress") self.postMessage({ state: "downloading", progress: Math.round(event.progress) });
      },
    }).catch((error) => {
      model = undefined;
      throw error;
    });
    const transcribe = await model;
    self.postMessage({ state: "transcribing" });
    const code = data.language.split("-")[0];
    const language = code === "fil" ? "tl" : code === "yue" ? undefined : code;
    const result = await transcribe(data.samples, {
      language,
      task: "transcribe",
      chunk_length_s: 23,
      stride_length_s: 3,
      return_timestamps: false,
    });
    const text = Array.isArray(result) ? result.map((part) => part.text).join(" ") : result.text;
    self.postMessage({ state: "done", text: text.trim() });
  } catch (error) {
    self.postMessage({ state: "error" });
    console.warn("[speech-model]", error instanceof Error ? error.message : "Unknown error");
  }
};
