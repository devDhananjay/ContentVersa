import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { DOCVERSE_PATH, docverseTools } from "@/lib/tools/docverse";

export const metadata = buildMetadata({
  title: "Image Tools India | Photo 20KB, Passport, Stamp Size, Aadhaar Mask",
  description:
    "Free browser image tools for India: compress photo to 10/20/50/100 KB for SSC UPSC bank forms, passport & stamp-size photos, signature cleaner, Aadhaar masking, HEIC to JPG and bulk resize — files stay on your device.",
  path: "/tools/image",
  keywords: [
    "compress image to 20kb",
    "फोटो 20 केबी",
    "passport photo maker",
    "stamp size photo",
    "aadhaar masking",
    "resize signature",
    "heic to jpg",
  ],
});

export default function ImageToolsHubPage() {
  const imageSlugs = [
    "compress-image",
    "compress-image-10kb",
    "compress-image-20kb",
    "compress-image-30kb",
    "compress-image-50kb",
    "compress-image-100kb",
    "compress-image-200kb",
    "compress-image-500kb",
    "heic-to-jpg",
    "bulk-image-resizer",
    "resize-image",
    "crop-image",
    "edit-image",
    "remove-background",
    "redact-image",
    "image-collage",
    "image-base64",
    "passport-photo",
    "stamp-size-photo",
    "resize-signature",
    "signature-cropper",
    "signature-background-cleaner",
    "photo-signature-merge",
    "id-card-print-layout",
    "aadhaar-masking",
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
