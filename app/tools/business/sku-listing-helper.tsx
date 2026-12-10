"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export function SkuListingHelper() {
  const [brand, setBrand] = useState("CV");
  const [category, setCategory] = useState("TSHIRT");
  const [color, setColor] = useState("BLK");
  const [sizes, setSizes] = useState("S,M,L,XL");
  const [title, setTitle] = useState("");
  const [bullets, setBullets] = useState("");

  const clean = (s: string) => s.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "");
  const skus = sizes
    .split(",")
    .map((s) => clean(s))
    .filter(Boolean)
    .map((sz, i) => `${clean(brand) || "SKU"}-${clean(category) || "ITEM"}-${clean(color) || "STD"}-${sz}-${String(i + 1).padStart(2, "0")}`);

  return (
    <Card>
      <CardContent className="space-y-6 p-4 sm:p-6">
        <div className="space-y-3">
          <h2 className="text-base font-semibold">SKU Generator</h2>
          <div className="grid gap-3 sm:grid-cols-4">
            <Input placeholder="Brand code" value={brand} onChange={(e) => setBrand(e.target.value)} />
            <Input placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
            <Input placeholder="Color / Variant" value={color} onChange={(e) => setColor(e.target.value)} />
            <Input placeholder="Sizes (comma-sep)" value={sizes} onChange={(e) => setSizes(e.target.value)} />
          </div>
          {skus.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border bg-muted/20 p-3">
              {skus.map((sku) => (
                <code key={sku} className="rounded bg-background px-2 py-1 text-xs font-semibold border">{sku}</code>
              ))}
              <Button type="button" size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(skus.join("\n"))}>
                Copy all
              </Button>
            </div>
          )}
        </div>

        <div className="space-y-3 border-t pt-5">
          <h2 className="text-base font-semibold">Marketplace Listing Character Counter</h2>
          <label className="block space-y-1 text-sm">
            <span className="flex justify-between">
              <span>Product Title</span>
              <span className="text-xs text-muted-foreground">{title.length} chars (Amazon ≤200 · Flipkart ≤150 · Meesho ≤120)</span>
            </span>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Paste your product listing title" />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="flex justify-between">
              <span>Key Bullet Points / Description</span>
              <span className="text-xs text-muted-foreground">{bullets.length} chars</span>
            </span>
            <textarea
              rows={4}
              value={bullets}
              onChange={(e) => setBullets(e.target.value)}
              placeholder="Paste bullet points or description"
              className="w-full rounded-md border bg-background p-3 text-sm"
            />
          </label>
        </div>
      </CardContent>
    </Card>
  );
}
