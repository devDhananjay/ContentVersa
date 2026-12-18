"use client";

import * as React from "react";
import { ExternalLink, TrainFront } from "lucide-react";
import { isValidTrainNumber, trainStatusLinks } from "@/lib/tools/railway";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function TrainRunningStatusTool() {
  const [train, setTrain] = React.useState("");
  const valid = isValidTrainNumber(train);
  const [live, alternate, official] = trainStatusLinks(train);

  return (
    <div className="max-w-2xl space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrainFront className="h-5 w-5" />
            Live train running status
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="train">Train number</Label>
            <Input
              id="train"
              aria-describedby="train-status-help"
              inputMode="numeric"
              maxLength={5}
              value={train}
              onChange={(e) =>
                setTrain(e.target.value.replace(/\D/g, "").slice(0, 5))
              }
              placeholder="12951"
              className="font-mono text-lg tracking-widest"
            />
          </div>
          <p id="train-status-help" className="text-sm text-muted-foreground">
            {valid
              ? "Choose a provider for this train. In NTES, select Spot Your Train and enter your train number and the date it left its first station."
              : "Enter a 4–5 digit train number, or open NTES to search for your train."}
          </p>
          <div className="flex flex-wrap gap-2">
            {valid && [live, alternate].map((provider, index) => (
              <Button key={provider.href} variant={index === 0 ? "cta" : "outline"} asChild>
                <a href={provider.href} target="_blank" rel="noopener noreferrer">
                  {provider.label}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Button>
            ))}
            <Button variant={valid ? "outline" : "cta"} asChild>
              <a href={official.href} target="_blank" rel="noopener noreferrer">
                Open official NTES
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
