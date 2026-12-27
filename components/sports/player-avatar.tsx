"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { publicSportsImage } from "@/lib/sports/public-presentation";

export function PlayerAvatar({ name, imageUrl, sizes, className }: {
  name: string;
  imageUrl?: string;
  sizes: string;
  className?: string;
}) {
  const [failedImage, setFailedImage] = useState<string>();
  const src = publicSportsImage(imageUrl);
  const words = name.trim().split(/\s+/);
  const initials = [words[0]?.[0], words.length > 1 ? words.at(-1)?.[0] : ""].join("").toUpperCase();
  return (
    <span className={cn("relative grid shrink-0 place-items-center overflow-hidden bg-muted font-display font-extrabold", className)} aria-hidden>
      {src && src !== failedImage ? (
        <Image src={src} alt="" fill sizes={sizes} className="object-cover object-top" unoptimized onError={() => setFailedImage(src)} />
      ) : initials}
    </span>
  );
}
