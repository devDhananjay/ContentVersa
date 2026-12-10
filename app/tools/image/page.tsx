import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { DOCVERSE_PATH, docverseTools } from "@/lib/tools/docverse";

export const metadata = buildMetadata({
  title: "Image Tools | Compress, Resize, Crop, Passport Photo & Background Remover",
  description: "Free browser-based image utilities: compress to KB, resize in px/cm/in, crop, remove background, make collages, passport photos and exam signatures.",
  path: "/tools/image",
  keywords: ["image tools", "compress image to 20kb", "passport photo maker", "resize signature", "crop image"],
});

export default function ImageToolsHubPage() {
  const imageSlugs = [
    "compress-image",
    "compress-image-20kb",
    "compress-image-50kb",
    "resize-image",
    "crop-image",
    "edit-image",
    "remove-background",
    "redact-image",
    "image-collage",
    "image-base64",
    "passport-photo",
    "resize-signature",
    "photo-signature-merge",
    "exam-documents",
    "handwritten-declaration-resizer",
    "thumb-impression-resizer",
    "jpg-to-png",
    "png-to-jpg",
    "jpg-to-webp",
    "webp-to-jpg",
    "svg-to-png",
    "image-exif-metadata",
    "image-color-palette",
    "pixelate-image",
    "grayscale-dpi-aspect",
  ] as const;

  return (
    <VerseHubPage
      title="Image & Exam Photo Tools"
      description="Compress images to exact KB limits, resize in px/cm/inches, crop, edit, remove backgrounds, and prepare passport or government exam photos locally."
      basePath={DOCVERSE_PATH}
      tools={imageSlugs.map((slug) => ({ slug, ...docverseTools[slug] }))}
    />
  );
}
