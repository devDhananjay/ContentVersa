"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const CODES = [
  { code: "998314", type: "SAC", desc: "IT design, software development & consulting services", rate: "18%" },
  { code: "998313", type: "SAC", desc: "IT infrastructure, hosting & cloud support services", rate: "18%" },
  { code: "998361", type: "SAC", desc: "Advertising & digital marketing agency services", rate: "18%" },
  { code: "998222", type: "SAC", desc: "Accounting, auditing, bookkeeping & tax consultancy", rate: "18%" },
  { code: "999293", type: "SAC", desc: "Commercial coaching, training & skill courses", rate: "18%" },
  { code: "996311", type: "SAC", desc: "Hotel / accommodation services (rate varies by tariff)", rate: "12% / 18%" },
  { code: "996511", type: "SAC", desc: "Road freight / goods transport agency services", rate: "5% / 12%" },
  { code: "6109", type: "HSN", desc: "T-shirts, singlets and vests, knitted or crocheted", rate: "5% (≤₹1000) / 12%" },
  { code: "6205", type: "HSN", desc: "Men's or boys' shirts (woven garments)", rate: "5% (≤₹1000) / 12%" },
  { code: "6403", type: "HSN", desc: "Footwear with outer soles of rubber/plastics/leather", rate: "12% / 18%" },
  { code: "8517", type: "HSN", desc: "Smartphones, mobile handsets & telecom equipment", rate: "18%" },
  { code: "8471", type: "HSN", desc: "Laptops, desktop computers & data processing units", rate: "18%" },
  { code: "4901", type: "HSN", desc: "Printed books, brochures & leaflets", rate: "0%" },
  { code: "4820", type: "HSN", desc: "Notebooks, registers, account books & stationery", rate: "12%" },
  { code: "3304", type: "HSN", desc: "Beauty, skincare & makeup preparations", rate: "18%" },
  { code: "7113", type: "HSN", desc: "Gold & silver jewellery articles", rate: "3%" },
  { code: "9503", type: "HSN", desc: "Toys, scale models & puzzles", rate: "12% / 18%" },
  { code: "8504", type: "HSN", desc: "Chargers, power banks, adapters & transformers", rate: "18%" },
];

export function HsnSacFinder() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const filtered = CODES.filter((c) => !q || `${c.code} ${c.type} ${c.desc} ${c.rate}`.toLowerCase().includes(q));

  return (
    <Card>
      <CardContent className="space-y-4 p-4 sm:p-6">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search HSN/SAC code, product or service (e.g. software, 9983, shirt, jewellery)"
          aria-label="Search HSN or SAC code"
        />
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted text-xs">
              <tr>
                <th className="px-3 py-2">Code</th>
                <th className="px-3 py-2">Type</th>
                <th className="px-3 py-2">Description</th>
                <th className="px-3 py-2">Common GST Slab</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.code} className="border-t">
                  <td className="px-3 py-2 font-mono font-semibold">{item.code}</td>
                  <td className="px-3 py-2 text-xs">{item.type}</td>
                  <td className="px-3 py-2">{item.desc}</td>
                  <td className="px-3 py-2 font-medium">{item.rate}</td>
                </tr>
              ))}
              {!filtered.length && (
                <tr>
                  <td colSpan={4} className="px-3 py-4 text-center text-muted-foreground">
                    No matching common reference code found. Check CBIC GST portal for full 8-digit schedules.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
