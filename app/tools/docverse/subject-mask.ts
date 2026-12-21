import type { InferenceSession } from "onnxruntime-web";

const size = 320;
const pixels = size * size;
const means = [0.485, 0.456, 0.406];
const deviations = [0.229, 0.224, 0.225];
let sessionPromise: Promise<InferenceSession> | undefined;

async function getModel() {
  const ort = await import("onnxruntime-web/wasm");
  ort.env.wasm.numThreads = 1;
  sessionPromise ??= ort.InferenceSession.create("/models/u2netp/model.onnx", {
    executionProviders: ["wasm"],
  }).catch((error) => {
    sessionPromise = undefined;
    throw error;
  });
  return { ort, session: await sessionPromise };
}

export async function removePhotoBackground(bitmap: ImageBitmap, replacement: string | null) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const sample = canvas.getContext("2d", { willReadFrequently: true });
  if (!sample) throw new Error("Image processing is unavailable.");

  // U²-Net-p expects a 320 × 320, ImageNet-normalized RGB tensor.
  sample.fillStyle = "#fff";
  sample.fillRect(0, 0, size, size);
  sample.imageSmoothingQuality = "high";
  sample.drawImage(bitmap, 0, 0, size, size);
  const source = sample.getImageData(0, 0, size, size).data;
  let peak = 1;
  for (let i = 0; i < source.length; i += 4) {
    peak = Math.max(peak, source[i], source[i + 1], source[i + 2]);
  }
  const input = new Float32Array(pixels * 3);
  for (let channel = 0; channel < 3; channel++) {
    for (let i = 0; i < pixels; i++) {
      input[channel * pixels + i] = (source[i * 4 + channel] / peak - means[channel]) / deviations[channel];
    }
  }

  const { ort, session } = await getModel();
  const tensor = new ort.Tensor("float32", input, [1, 3, size, size]);
  const output = session.outputNames[0];
  const result = await session.run({ [session.inputNames[0]]: tensor }, [output]);
  const prediction = result[output];
  const mask = sample.createImageData(size, size);
  try {
    const values = prediction.data as Float32Array;
    let min = Infinity;
    let max = -Infinity;
    for (const value of values) {
      min = Math.min(min, value);
      max = Math.max(max, value);
    }
    if (!Number.isFinite(max - min) || max - min < 0.05) {
      throw new Error("A clear subject could not be detected. Try a different photo or Solid color mode.");
    }

    for (let i = 0; i < pixels; i++) {
      const normalized = (values[i] - min) / (max - min);
      // Suppress low-confidence texture while keeping the edge antialiased.
      const alpha = Math.max(0, Math.min(1, (normalized - 0.18) / 0.62));
      mask.data[i * 4 + 3] = Math.round(alpha * alpha * (3 - 2 * alpha) * 255);
    }
  } finally {
    prediction.dispose();
    tensor.dispose();
  }
  sample.putImageData(mask, 0, 0);

  const resultCanvas = document.createElement("canvas");
  resultCanvas.width = bitmap.width;
  resultCanvas.height = bitmap.height;
  const ctx = resultCanvas.getContext("2d");
  if (!ctx) throw new Error("Image processing is unavailable.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(canvas, 0, 0, resultCanvas.width, resultCanvas.height);
  if (replacement) {
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = replacement;
    ctx.fillRect(0, 0, resultCanvas.width, resultCanvas.height);
  }
  return resultCanvas;
}
