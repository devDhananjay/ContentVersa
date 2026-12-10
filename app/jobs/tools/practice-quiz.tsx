"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const QUESTIONS = [
  {
    q: "Choose the grammatically correct sentence:",
    options: [
      "Neither of the candidates were selected.",
      "Neither of the candidates was selected.",
      "Neither of the candidate was selected.",
    ],
    answer: 1,
    explain: "'Neither of + plural noun' takes a singular verb ('was').",
  },
  {
    q: "Select the synonym of 'PRUDENT':",
    options: ["Reckless", "Cautious and wise", "Temporary"],
    answer: 1,
    explain: "Prudent means acting with care and forethought.",
  },
  {
    q: "Which preposition completes: 'She is proficient ___ financial modeling.'?",
    options: ["in", "on", "to"],
    answer: 0,
    explain: "Standard usage is 'proficient in' a skill or subject.",
  },
];

export function PracticeQuiz() {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const score = QUESTIONS.reduce((acc, q, i) => (answers[i] === q.answer ? acc + 1 : acc), 0);

  return (
    <div className="space-y-4">
      {QUESTIONS.map((item, qi) => (
        <Card key={qi}>
          <CardContent className="space-y-3 p-4">
            <p className="font-medium text-sm">{qi + 1}. {item.q}</p>
            <div className="flex flex-col gap-2">
              {item.options.map((opt, oi) => {
                const picked = answers[qi] === oi;
                const show = answers[qi] !== undefined;
                return (
                  <Button
                    key={oi}
                    type="button"
                    variant={picked ? "default" : "outline"}
                    className="justify-start text-left h-auto py-2"
                    onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                  >
                    {opt}
                  </Button>
                );
              })}
            </div>
            {answers[qi] !== undefined && (
              <p className="text-xs text-muted-foreground">
                {answers[qi] === item.answer ? "Correct! " : "Incorrect. "}
                {item.explain}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
      <p className="text-sm font-semibold">Current Score: {score} / {QUESTIONS.length}</p>
    </div>
  );
}
