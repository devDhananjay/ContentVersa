"use client";

import { InlineForwardArrow } from "@/components/ui/inline-forward-arrow";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const STD_CODES = [
  ["New Delhi", "011", "Delhi NCR"],
  ["Mumbai", "022", "Maharashtra"],
  ["Kolkata", "033", "West Bengal"],
  ["Chennai", "044", "Tamil Nadu"],
  ["Hyderabad", "040", "Telangana"],
  ["Bengaluru", "080", "Karnataka"],
  ["Pune", "020", "Maharashtra"],
  ["Ahmedabad", "079", "Gujarat"],
  ["Jaipur", "0141", "Rajasthan"],
  ["Lucknow", "0522", "Uttar Pradesh"],
  ["Patna", "0612", "Bihar"],
  ["Bhopal", "0755", "Madhya Pradesh"],
  ["Chandigarh", "0172", "Chandigarh / PB / HR"],
  ["Kochi", "0484", "Kerala"],
  ["Guwahati", "0361", "Assam"],
];

const SERVICES = [
  { name: "Passport Seva (Ministry of External Affairs)", url: "https://www.passportindia.gov.in/", notes: "Fresh passport, renewal, Tatkaal appointments and document advisor." },
  { name: "Income Tax e-Filing & Instant PAN / Link PAN-Aadhaar", url: "https://www.incometax.gov.in/", notes: "ITR filing, Form 26AS/AIS, PAN verification and e-Pay Tax." },
  { name: "Protean (NSDL) & UTIITSL PAN Services", url: "https://www.onlineservices.nsdl.com/paam/endUserRegisterContact.html", notes: "New PAN application (Form 49A), corrections and e-PAN reprint." },
  { name: "Election Commission Voters' Service Portal", url: "https://voters.eci.gov.in/", notes: "New voter registration (Form 6), EPIC download and electoral roll search." },
  { name: "Parivahan Sewa (MoRTH — Driving Licence & Vehicle RC)", url: "https://parivahan.gov.in/", notes: "Sarathi DL application, Vahan RC status and e-Challan payment." },
  { name: "MyScheme — National Govt Scheme Eligibility Finder", url: "https://www.myscheme.gov.in/", notes: "Search central & state welfare schemes by age, income and category." },
  { name: "India Post (PIN Code & Speed Post Tracking)", url: "https://www.indiapost.gov.in/", notes: "Official postal directory, PIN code search and consignment tracking." },
  { name: "RBI / NPCI Banking & IFSC/MICR Reference", url: "https://www.rbi.org.in/", notes: "Official bank branch NEFT/RTGS/IFSC & 9-digit MICR clearing directory." },
];

export function GovtServicesGuide() {
  const [stdQuery, setStdQuery] = useState("");
  const filteredStd = STD_CODES.filter(([city, code, state]) =>
    `${city} ${code} ${state}`.toLowerCase().includes(stdQuery.trim().toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        {SERVICES.map((s) => (
          <Card key={s.url}>
            <CardContent className="space-y-2 p-4">
              <h2 className="font-semibold text-base">{s.name}</h2>
              <p className="text-sm text-muted-foreground">{s.notes}</p>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-medium text-primary hover:underline">
                Visit official portal<InlineForwardArrow />
              </a>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="space-y-3 p-4 sm:p-6">
          <h2 className="font-semibold">Major City STD Codes &amp; 9-Digit MICR Format</h2>
          <p className="text-xs text-muted-foreground">
            MICR (Magnetic Ink Character Recognition) is a 9-digit code printed on cheques: first 3 digits = City code, middle 3 = Bank code, last 3 = Branch code. Use our IFSC Finder for branch-level MICR lookups.
          </p>
          <Input value={stdQuery} onChange={(e) => setStdQuery(e.target.value)} placeholder="Filter city, state or STD code (e.g. 080, Jaipur)" />
          <div className="grid gap-2 sm:grid-cols-3 text-xs">
            {filteredStd.map(([city, code, state]) => (
              <div key={code} className="rounded border p-2.5 flex justify-between">
                <span><strong>{city}</strong> ({state})</span>
                <code className="font-semibold">{code}</code>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
