import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtNum, n, numField, parseSafeDate, s, selField } from "./helpers";

export const global500Batch3Education: CalcToolDef[] = [
  // 1. Required Final Exam Score
  calcDef({
    slug: "required-final-exam-score",
    hub: "education",
    title: "Required Final Exam Score Calculator",
    description: "Calculate the exact score needed on your final exam to achieve your target course grade.",
    keywords: ["final grade calculator", "required exam marks"],
    fields: [
      numField("currentGrade", "Current Course Grade (%)", 82, { min: 0, max: 100, step: 0.5 }),
      numField("targetGrade", "Target Overall Grade (%)", 85, { min: 0, max: 100, step: 0.5 }),
      numField("finalWeight", "Final Exam Weight (%)", 30, { min: 1, max: 99, step: 5 }),
    ],
    compute(v) {
      const w = n(v.finalWeight, 30) / 100;
      const req = (n(v.targetGrade) - n(v.currentGrade) * (1 - w)) / Math.max(0.01, w);
      return {
        metrics: [
          { label: "Required Final Exam Score", value: `${fmtNum(req, 1)}%`, highlight: true },
          { label: "Feasibility", value: req <= 100 ? (req <= 0 ? "Target Already Secured!" : "Achievable") : "Exceeds 100% (Needs Extra Credit)" },
        ],
      };
    },
  }),
  // 2. Reading Completion Time
  calcDef({
    slug: "reading-completion-time-estimator",
    hub: "education",
    title: "Book & Textbook Reading Completion Time Estimator",
    description: "Estimate total hours and days needed to finish a book or syllabus based on pages and reading speed (WPM).",
    keywords: ["book reading time calculator", "textbook pages per day"],
    fields: [
      numField("pages", "Pages Remaining", 320, { min: 1, step: 10 }),
      numField("wordsPerPage", "Avg Words / Page", 300, { min: 100, max: 800, step: 25 }),
      numField("wpm", "Reading Speed (Words/Min)", 200, { min: 50, max: 800, step: 25 }),
      numField("dailyMins", "Daily Reading Time (Minutes)", 40, { min: 5, max: 480, step: 5 }),
    ],
    compute(v) {
      const totalMins = (n(v.pages) * n(v.wordsPerPage)) / Math.max(20, n(v.wpm));
      const days = totalMins / Math.max(5, n(v.dailyMins));
      return {
        metrics: [
          { label: "Days to Finish", value: `${Math.ceil(days)} days`, highlight: true },
          { label: "Total Reading Hours", value: `${fmtNum(totalMins / 60, 1)} hrs` },
          { label: "Pages Per Day", value: fmtNum(n(v.pages) / Math.max(1, days), 1) },
        ],
      };
    },
  }),
  // 3. Spaced Repetition Revision Dates
  calcDef({
    slug: "spaced-repetition-revision-dates",
    hub: "education",
    title: "Spaced Repetition (1-3-7-21-30 Day) Revision Scheduler",
    description: "Generate optimal spaced-repetition review dates from the day you first learn a chapter or topic.",
    keywords: ["spaced repetition schedule", "revision timetable dates"],
    fields: [
      { id: "learnDate", label: "Date First Learned", type: "date", defaultValue: "2026-12-26" },
    ],
    compute(v) {
      const base = parseSafeDate(v.learnDate, "2026-12-26");
      if (!base) return { metrics: [], error: "Please enter a valid date (YYYY-MM-DD)." };
      const intervals = [1, 3, 7, 14, 21, 30, 60];
      const rows = intervals.map((d, i) => {
        const dt = new Date(base);
        dt.setUTCDate(dt.getUTCDate() + d);
        return [`Review ${i + 1}`, `+${d} days`, dt.toISOString().slice(0, 10)];
      });
      return {
        metrics: [
          { label: "1st Recall Review", value: String(rows[0][2]), highlight: true },
          { label: "7-Day Consolidation", value: String(rows[2][2]) },
          { label: "30-Day Mastery Check", value: String(rows[4][2]) },
        ],
        schedule: { headers: ["Stage", "Interval", "Review Date"], rows },
      };
    },
  }),
  // 4. Academic Workload Hours
  calcDef({
    slug: "academic-workload-hours-planner",
    hub: "education",
    title: "Semester Credit Hours & Weekly Study Workload Planner",
    description: "Calculate recommended weekly self-study hours based on course credits, difficulty, and part-time work.",
    keywords: ["credit hours study calculator", "weekly study hours planner"],
    fields: [
      numField("credits", "Enrolled Semester Credits", 15, { min: 1, max: 35 }),
      numField("studyPerCredit", "Self-Study Hrs / Credit (2–3 hrs)", 2.5, { min: 1, max: 5, step: 0.5 }),
      numField("partTimeHrs", "Part-Time Job / Commute Hrs/Wk", 10, { min: 0, max: 50 }),
    ],
    compute(v) {
      const classHrs = n(v.credits);
      const studyHrs = classHrs * n(v.studyPerCredit, 2.5);
      const totalAcademic = classHrs + studyHrs;
      const totalCommitted = totalAcademic + n(v.partTimeHrs);
      return {
        metrics: [
          { label: "Total Weekly Academic Load", value: `${fmtNum(totalAcademic, 1)} hrs/wk`, highlight: true },
          { label: "Recommended Self-Study", value: `${fmtNum(studyHrs, 1)} hrs/wk` },
          { label: "Total Committed (incl. Job)", value: `${fmtNum(totalCommitted, 1)} hrs/wk` },
        ],
      };
    },
  }),
  // 5. Cumulative GPA Target Planner
  calcDef({
    slug: "cumulative-gpa-target-planner",
    hub: "education",
    title: "Cumulative GPA Recovery & Target Semester Planner",
    description: "Find the semester GPA required across remaining credits to raise your cumulative GPA to a target.",
    keywords: ["target cumulative gpa calculator", "raise gpa calculator"],
    fields: [
      numField("curGpa", "Current Cumulative GPA", 3.1, { min: 0, max: 10, step: 0.05 }),
      numField("completedCredits", "Completed Credits", 60, { min: 1, max: 300 }),
      numField("nextCredits", "Upcoming Credits", 30, { min: 1, max: 150 }),
      numField("targetGpa", "Target Cumulative GPA", 3.4, { min: 0, max: 10, step: 0.05 }),
    ],
    compute(v) {
      const totCredits = n(v.completedCredits) + n(v.nextCredits);
      const req = (n(v.targetGpa) * totCredits - n(v.curGpa) * n(v.completedCredits)) / Math.max(1, n(v.nextCredits));
      return {
        metrics: [
          { label: "Required Upcoming GPA", value: fmtNum(req, 2), highlight: true },
          { label: "Total Credits at End", value: String(totCredits) },
        ],
      };
    },
  }),
  // 6. Weighted Assignment Grade
  calcDef({
    slug: "weighted-assignment-grade-calc",
    hub: "education",
    title: "Weighted Syllabus & Assignment Grade Calculator",
    description: "Compute current weighted course percentage across quizzes, labs, midterm, participation, and projects.",
    keywords: ["weighted grade calculator", "syllabus grade calculator"],
    fields: [
      numField("s1", "Quizzes Score (%)", 88, { min: 0, max: 100 }),
      numField("w1", "Quizzes Weight (%)", 20, { min: 0, max: 100 }),
      numField("s2", "Assignments / Labs Score (%)", 92, { min: 0, max: 100 }),
      numField("w2", "Assignments Weight (%)", 30, { min: 0, max: 100 }),
      numField("s3", "Midterm / Project Score (%)", 79, { min: 0, max: 100 }),
      numField("w3", "Midterm / Project Weight (%)", 50, { min: 0, max: 100 }),
    ],
    compute(v) {
      const totW = Math.max(1, n(v.w1) + n(v.w2) + n(v.w3));
      const weighted = (n(v.s1) * n(v.w1) + n(v.s2) * n(v.w2) + n(v.s3) * n(v.w3)) / totW;
      return {
        metrics: [
          { label: "Weighted Course Grade", value: `${fmtNum(weighted, 2)}%`, highlight: true },
          { label: "Total Weight Accounted", value: `${fmtNum(totW, 0)}%` },
        ],
      };
    },
  }),
  // 7. Lecture Playback Speed Time Saved
  calcDef({
    slug: "citation-reading-speed-check",
    hub: "education",
    title: "Lecture Playback Speed & Time Saved Calculator",
    description: "Calculate exact watch time and minutes saved when watching recorded lectures at 1.25x, 1.5x, 1.75x, or 2x.",
    keywords: ["playback speed time calculator", "1.5x lecture time saved"],
    fields: [
      numField("mins", "Total Lecture Duration (Minutes)", 180, { min: 1, step: 10 }),
      selField("speed", "Playback Speed", "1.5", [
        { label: "1.25×", value: "1.25" },
        { label: "1.5×", value: "1.5" },
        { label: "1.75×", value: "1.75" },
        { label: "2.0×", value: "2" },
      ]),
    ],
    compute(v) {
      const spd = Number(v.speed ?? 1.5);
      const watch = n(v.mins) / spd;
      const saved = n(v.mins) - watch;
      return {
        metrics: [
          { label: `Watch Time at ${spd}×`, value: `${Math.floor(watch / 60)}h ${Math.round(watch % 60)}m`, highlight: true },
          { label: "Time Saved", value: `${Math.round(saved)} mins` },
        ],
      };
    },
  }),
  // 8. Exam Section Pacing Timer
  calcDef({
    slug: "exam-question-pacing-timer",
    hub: "education",
    title: "Exam Section Time Allocation & Per-Question Pacer",
    description: "Allocate optimal seconds/minutes per MCQ or essay question with built-in buffer time for review.",
    keywords: ["exam time per question calculator", "mcq pacing calculator"],
    fields: [
      numField("totalMins", "Total Exam Time (Minutes)", 180, { min: 5, step: 5 }),
      numField("reviewMins", "Reserved Revision Buffer (Minutes)", 15, { min: 0, max: 60 }),
      numField("questions", "Total Questions", 100, { min: 1 }),
    ],
    compute(v) {
      const activeMins = Math.max(1, n(v.totalMins) - n(v.reviewMins));
      const secsPerQ = (activeMins * 60) / Math.max(1, n(v.questions));
      return {
        metrics: [
          { label: "Time Per Question", value: `${fmtNum(secsPerQ, 0)} sec (${fmtNum(secsPerQ / 60, 2)} min)`, highlight: true },
          { label: "Active Solving Time", value: `${activeMins} mins` },
          { label: "Questions / Hour Pace", value: fmtNum(3600 / Math.max(1, secsPerQ), 1) },
        ],
      };
    },
  }),
  // 9. MCQ Guessing Expected Value
  calcDef({
    slug: "mcq-guessing-expected-value",
    hub: "education",
    title: "MCQ Guessing Expected Value & Elimination Odds Calculator",
    description: "Calculate expected mark gain or loss when eliminating 1, 2, or 3 wrong options on negative-marking MCQs.",
    keywords: ["mcq guessing expected value", "option elimination odds"],
    fields: [
      numField("correctMarks", "Marks for Correct Answer", 4, { min: 0.5, step: 0.5 }),
      numField("wrongPenalty", "Negative Penalty for Wrong Answer", 1, { min: 0, step: 0.25 }),
      numField("remainingOptions", "Remaining Plausible Options (2, 3, or 4)", 2, { min: 1, max: 5 }),
    ],
    compute(v) {
      const opts = Math.max(1, Math.round(n(v.remainingOptions, 2)));
      const pWin = 1 / opts;
      const ev = pWin * n(v.correctMarks) - (1 - pWin) * n(v.wrongPenalty);
      return {
        metrics: [
          { label: "Expected Value / Guess", value: `${ev >= 0 ? "+" : ""}${fmtNum(ev, 2)} marks`, highlight: true },
          { label: "Win Probability", value: `${fmtNum(pWin * 100, 1)}%` },
          { label: "Strategy Verdict", value: ev > 0 ? "Statistically Favorable to Guess" : ev === 0 ? "Neutral Odds" : "Skip Unless Confident" },
        ],
      };
    },
  }),
  // 10. Flashcard Daily Deck Planner
  calcDef({
    slug: "flashcard-daily-deck-planner",
    hub: "education",
    title: "Flashcard Deck Daily New-Cards & Review Load Estimator",
    description: "Plan daily new flashcards and estimate steady-state review time (Anki-style) before your exam date.",
    keywords: ["flashcard deck planner", "anki daily cards calculator"],
    fields: [
      numField("totalCards", "Total Cards in Deck", 1200, { min: 10, step: 50 }),
      numField("daysUntilExam", "Days Until Exam", 45, { min: 1, max: 365 }),
      numField("secPerCard", "Avg Seconds / Card Review", 8, { min: 2, max: 60 }),
    ],
    compute(v) {
      const learnDays = Math.max(1, Math.floor(n(v.daysUntilExam) * 0.8));
      const newPerDay = Math.ceil(n(v.totalCards) / learnDays);
      const steadyReviews = newPerDay * 4;
      const dailyMins = ((newPerDay + steadyReviews) * n(v.secPerCard)) / 60;
      return {
        metrics: [
          { label: "New Cards / Day", value: `${newPerDay} cards/day`, highlight: true },
          { label: "Est. Daily Review Peak", value: `~${steadyReviews} reviews` },
          { label: "Est. Daily Time", value: `${Math.round(dailyMins)} mins/day` },
        ],
      };
    },
  }),
  // 11. College Scholarship Net Tuition
  calcDef({
    slug: "scholarship-net-tuition-calc",
    hub: "education",
    title: "College Scholarship & Net Tuition Cost Calculator",
    description: "Compare net 4-year college cost after merit scholarships, grants, living expenses, and annual fee inflation.",
    keywords: ["net tuition cost calculator", "scholarship comparison"],
    fields: [
      numField("annualTuition", "Annual Sticker Tuition", 40000, { min: 0, step: 1000 }),
      numField("annualAid", "Annual Scholarship / Grant", 15000, { min: 0, step: 1000 }),
      numField("living", "Annual Room, Board & Books", 14000, { min: 0, step: 1000 }),
      numField("years", "Degree Years", 4, { min: 1, max: 6 }),
      numField("inflation", "Annual Fee Hike (%)", 4, { min: 0, max: 15 }),
    ],
    compute(v) {
      let total = 0;
      const yrs = Math.round(n(v.years, 4));
      for (let y = 0; y < yrs; y++) {
        const netYr = Math.max(0, n(v.annualTuition) * Math.pow(1 + n(v.inflation) / 100, y) - n(v.annualAid)) + n(v.living);
        total += netYr;
      }
      return {
        metrics: [
          { label: `Total ${yrs}-Year Net Cost`, value: fmtNum(total, 0), highlight: true },
          { label: "Year-1 Out-of-Pocket", value: fmtNum(Math.max(0, n(v.annualTuition) - n(v.annualAid)) + n(v.living), 0) },
          { label: "Total Aid Saved", value: fmtNum(n(v.annualAid) * yrs, 0) },
        ],
      };
    },
  }),
  // 12. IELTS Band Score Calculator
  calcDef({
    slug: "ielts-band-score-calculator",
    hub: "education",
    title: "IELTS Overall Band Score & Rounding Calculator",
    description: "Calculate official IELTS overall band score (rounded to nearest 0.5) from Listening, Reading, Writing, and Speaking.",
    keywords: ["ielts band score calculator", "ielts average rounding"],
    fields: [
      numField("listening", "Listening Band (0–9)", 7.5, { min: 0, max: 9, step: 0.5 }),
      numField("reading", "Reading Band (0–9)", 7.0, { min: 0, max: 9, step: 0.5 }),
      numField("writing", "Writing Band (0–9)", 6.5, { min: 0, max: 9, step: 0.5 }),
      numField("speaking", "Speaking Band (0–9)", 7.5, { min: 0, max: 9, step: 0.5 }),
    ],
    compute(v) {
      const avg = (n(v.listening) + n(v.reading) + n(v.writing) + n(v.speaking)) / 4;
      const overall = Math.round(avg * 2) / 2;
      const cefr = overall >= 8.5 ? "C2 (Expert)" : overall >= 7 ? "C1 (Good/Very Good)" : overall >= 5.5 ? "B2 (Modest/Competent)" : "B1 or below";
      return {
        metrics: [
          { label: "Official IELTS Overall Band", value: fmtNum(overall, 1), highlight: true },
          { label: "Raw Average", value: fmtNum(avg, 2) },
          { label: "CEFR Level", value: cefr },
        ],
      };
    },
  }),
  // 13. SAT to ACT Concordance
  calcDef({
    slug: "sat-act-score-concordance",
    hub: "education",
    title: "SAT to ACT Official Score Concordance Converter",
    description: "Convert between SAT total (400–1600) and ACT composite (1–36) scores using College Board concordance.",
    keywords: ["sat to act converter", "act to sat score"],
    fields: [
      numField("sat", "SAT Total Score (400–1600)", 1350, { min: 400, max: 1600, step: 10 }),
    ],
    compute(v) {
      const sat = Math.min(1600, Math.max(400, n(v.sat, 1350)));
      const act = Math.min(36, Math.max(9, Math.round(9 + ((sat - 590) / (1570 - 590)) * (36 - 9))));
      return {
        metrics: [
          { label: "Equivalent ACT Composite", value: `${act} / 36`, highlight: true },
          { label: "SAT Score Input", value: `${sat} / 1600` },
        ],
      };
    },
  }),
  // 14. Thesis Word Count Daily Target
  calcDef({
    slug: "thesis-word-count-daily-target",
    hub: "education",
    title: "Thesis / Dissertation Daily Word Count Planner",
    description: "Break a 5,000–80,000 word thesis or assignment into realistic daily writing targets before submission.",
    keywords: ["thesis word count planner", "dissertation daily words"],
    fields: [
      numField("targetWords", "Target Total Words", 15000, { min: 500, step: 500 }),
      numField("writtenWords", "Words Already Written", 3500, { min: 0, step: 250 }),
      numField("daysLeft", "Days Remaining (incl. Edit Buffer)", 30, { min: 1, max: 365 }),
      numField("editBufferPct", "Reserve Days for Editing (%)", 20, { min: 0, max: 50 }),
    ],
    compute(v) {
      const rem = Math.max(0, n(v.targetWords) - n(v.writtenWords));
      const writeDays = Math.max(1, Math.floor(n(v.daysLeft) * (1 - n(v.editBufferPct) / 100)));
      const perDay = Math.ceil(rem / writeDays);
      return {
        metrics: [
          { label: "Daily Writing Target", value: `${fmtNum(perDay, 0)} words/day`, highlight: true },
          { label: "Drafting Days", value: `${writeDays} days` },
          { label: "Editing Buffer Days", value: `${Math.max(0, Math.round(n(v.daysLeft)) - writeDays)} days` },
        ],
      };
    },
  }),
  // 15. Lab Percent Error Calculator
  calcDef({
    slug: "lab-percent-error-calculator",
    hub: "education",
    title: "Lab Experiment Percent Error & Percent Difference Calculator",
    description: "Calculate absolute error, percent error against theoretical value, and percent difference between two trials.",
    keywords: ["percent error calculator", "experimental error formula"],
    fields: [
      numField("measured", "Experimental / Measured Value", 9.65, { step: 0.01 }),
      numField("theoretical", "Theoretical / Accepted Value", 9.81, { step: 0.01 }),
    ],
    compute(v) {
      const absErr = Math.abs(n(v.measured) - n(v.theoretical));
      const pctErr = (absErr / Math.max(1e-9, Math.abs(n(v.theoretical)))) * 100;
      const pctDiff = (absErr / Math.max(1e-9, (Math.abs(n(v.measured)) + Math.abs(n(v.theoretical))) / 2)) * 100;
      return {
        metrics: [
          { label: "Percent Error", value: `${fmtNum(pctErr, 3)}%`, highlight: true },
          { label: "Absolute Error", value: fmtNum(absErr, 4) },
          { label: "Percent Difference", value: `${fmtNum(pctDiff, 3)}%` },
        ],
      };
    },
  }),
  // 16. Chemistry Solution Dilution C1V1 = C2V2
  calcDef({
    slug: "dilution-molarity-c1v1-calc",
    hub: "education",
    title: "Chemistry Solution Dilution (C1V1 = C2V2) Calculator",
    description: "Solve for stock concentration, final concentration, or volume needed using the C1V1 = C2V2 dilution equation.",
    keywords: ["c1v1 c2v2 calculator", "molarity dilution calculator"],
    fields: [
      numField("c1", "Stock Concentration C1 (M)", 5, { min: 0.001, step: 0.1 }),
      numField("c2", "Desired Final Concentration C2 (M)", 0.5, { min: 0.0001, step: 0.05 }),
      numField("v2", "Desired Final Volume V2 (mL)", 250, { min: 1, step: 10 }),
    ],
    compute(v) {
      const v1 = (n(v.c2) * n(v.v2)) / Math.max(1e-9, n(v.c1));
      const solvent = Math.max(0, n(v.v2) - v1);
      return {
        metrics: [
          { label: "Stock Volume Needed (V1)", value: `${fmtNum(v1, 2)} mL`, highlight: true },
          { label: "Solvent / Water to Add", value: `${fmtNum(solvent, 2)} mL` },
          { label: "Dilution Factor", value: `${fmtNum(n(v.c1) / Math.max(1e-9, n(v.c2)), 2)}×` },
        ],
      };
    },
  }),
  // 17. Simultaneous Linear 2x2 Solver
  calcDef({
    slug: "simultaneous-linear-2x2-solver",
    hub: "education",
    title: "2-Variable Simultaneous Linear Equations (ax + by = c) Solver",
    description: "Solve two linear equations in two unknowns (x, y) using Cramer's rule and detect parallel or coincident lines.",
    keywords: ["simultaneous equations solver", "2 variable linear system"],
    fields: [
      numField("a1", "Eq 1: a1 (coeff of x)", 2),
      numField("b1", "Eq 1: b1 (coeff of y)", 3),
      numField("c1", "Eq 1: c1 (RHS)", 13),
      numField("a2", "Eq 2: a2 (coeff of x)", 1),
      numField("b2", "Eq 2: b2 (coeff of y)", -1),
      numField("c2", "Eq 2: c2 (RHS)", -1),
    ],
    compute(v) {
      const det = n(v.a1) * n(v.b2) - n(v.a2) * n(v.b1);
      if (Math.abs(det) < 1e-12) {
        return { metrics: [{ label: "System Status", value: "No Unique Solution (Parallel / Dependent)", highlight: true }] };
      }
      const x = (n(v.c1) * n(v.b2) - n(v.c2) * n(v.b1)) / det;
      const y = (n(v.a1) * n(v.c2) - n(v.a2) * n(v.c1)) / det;
      return {
        metrics: [
          { label: "x", value: fmtNum(x, 4), highlight: true },
          { label: "y", value: fmtNum(y, 4), highlight: true },
          { label: "Determinant (D)", value: fmtNum(det, 4) },
        ],
      };
    },
  }),
  // 18. Two-Point Line Slope & Distance
  calcDef({
    slug: "linear-regression-slope-calc",
    hub: "education",
    title: "Two-Point Line Slope, Intercept & Distance Calculator",
    description: "Find slope (m), y-intercept, midpoint, Euclidean distance, and line equation from two (x, y) points.",
    keywords: ["slope intercept calculator", "two point distance"],
    fields: [
      numField("x1", "x1", 1),
      numField("y1", "y1", 2),
      numField("x2", "x2", 5),
      numField("y2", "y2", 10),
    ],
    compute(v) {
      const dx = n(v.x2) - n(v.x1);
      const dy = n(v.y2) - n(v.y1);
      const dist = Math.hypot(dx, dy);
      const mid = `(${fmtNum((n(v.x1) + n(v.x2)) / 2, 2)}, ${fmtNum((n(v.y1) + n(v.y2)) / 2, 2)})`;
      if (dx === 0) {
        return {
          metrics: [
            { label: "Line Equation", value: `x = ${n(v.x1)} (Vertical)`, highlight: true },
            { label: "Distance", value: fmtNum(dist, 4) },
            { label: "Midpoint", value: mid },
          ],
        };
      }
      const m = dy / dx;
      const b = n(v.y1) - m * n(v.x1);
      return {
        metrics: [
          { label: "Slope (m)", value: fmtNum(m, 4), highlight: true },
          { label: "Equation", value: `y = ${fmtNum(m, 3)}x ${b >= 0 ? "+" : "-"} ${fmtNum(Math.abs(b), 3)}` },
          { label: "Distance", value: fmtNum(dist, 4) },
          { label: "Midpoint", value: mid },
        ],
      };
    },
  }),
  // 19. 2x2 Matrix Determinant & Inverse
  calcDef({
    slug: "matrix-2x2-3x3-determinant",
    hub: "education",
    title: "2x2 Matrix Determinant, Trace & Inverse Calculator",
    description: "Compute determinant, trace, and inverse of a 2×2 matrix instantly with step-by-step formula.",
    keywords: ["2x2 matrix inverse calculator", "matrix determinant"],
    fields: [
      numField("a", "Row 1, Col 1 (a)", 4),
      numField("b", "Row 1, Col 2 (b)", 7),
      numField("c", "Row 2, Col 1 (c)", 2),
      numField("d", "Row 2, Col 2 (d)", 6),
    ],
    compute(v) {
      const a = n(v.a), b = n(v.b), c = n(v.c), d = n(v.d);
      const det = a * d - b * c;
      const trace = a + d;
      const inv = det !== 0 ? `[${fmtNum(d / det, 3)}, ${fmtNum(-b / det, 3)}; ${fmtNum(-c / det, 3)}, ${fmtNum(a / det, 3)}]` : "Singular (No Inverse)";
      return {
        metrics: [
          { label: "Determinant (ad - bc)", value: fmtNum(det, 4), highlight: true },
          { label: "Trace (a + d)", value: fmtNum(trace, 4) },
          { label: "Inverse Matrix A⁻¹", value: inv },
        ],
      };
    },
  }),
  // 20. Binomial Distribution PMF
  calcDef({
    slug: "binomial-probability-pmf-calc",
    hub: "education",
    title: "Binomial Distribution Probability P(X = k) Calculator",
    description: "Calculate exact binomial probability P(X = k), P(X ≤ k), mean, and variance for n independent trials.",
    keywords: ["binomial probability calculator", "binomial pmf cdf"],
    fields: [
      numField("nTrials", "Number of Trials (n)", 10, { min: 1, max: 100 }),
      numField("kSuccess", "Exact Successes (k)", 3, { min: 0, max: 100 }),
      numField("p", "Success Probability (p, 0–1)", 0.3, { min: 0, max: 1, step: 0.05 }),
    ],
    compute(v) {
      const N = Math.min(100, Math.max(1, Math.round(n(v.nTrials, 10))));
      const K = Math.min(N, Math.max(0, Math.round(n(v.kSuccess, 3))));
      const p = Math.min(1, Math.max(0, n(v.p, 0.3)));
      const comb = (nn: number, kk: number) => {
        let res = 1;
        for (let i = 1; i <= kk; i++) res = (res * (nn - i + 1)) / i;
        return res;
      };
      const pmf = (k: number) => comb(N, k) * Math.pow(p, k) * Math.pow(1 - p, N - k);
      let cdf = 0;
      for (let i = 0; i <= K; i++) cdf += pmf(i);
      return {
        metrics: [
          { label: `Exact P(X = ${K})`, value: `${fmtNum(pmf(K) * 100, 3)}%`, highlight: true },
          { label: `Cumulative P(X ≤ ${K})`, value: `${fmtNum(cdf * 100, 3)}%` },
          { label: "Mean (n·p)", value: fmtNum(N * p, 2) },
          { label: "Std Dev √(npq)", value: fmtNum(Math.sqrt(N * p * (1 - p)), 3) },
        ],
      };
    },
  }),
  // 21. Z-Score & Percentile
  calcDef({
    slug: "z-score-normal-percentile",
    hub: "education",
    title: "Statistics Z-Score & Standard Deviation Percentile Calculator",
    description: "Compute Z-score from raw score, mean, and standard deviation, plus approximate normal distribution percentile.",
    keywords: ["z score calculator", "normal percentile"],
    fields: [
      numField("x", "Raw Score (x)", 85, { step: 1 }),
      numField("mean", "Population Mean (μ)", 75, { step: 1 }),
      numField("sd", "Standard Deviation (σ)", 8, { min: 0.001, step: 0.5 }),
    ],
    compute(v) {
      const z = (n(v.x) - n(v.mean)) / Math.max(1e-9, n(v.sd, 1));
      // Abramowitz & Stegun normal CDF approximation
      const t = 1 / (1 + 0.2316419 * Math.abs(z));
      const d = 0.3989423 * Math.exp((-z * z) / 2);
      const prob = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
      const cdf = z >= 0 ? 1 - prob : prob;
      return {
        metrics: [
          { label: "Z-Score", value: fmtNum(z, 3), highlight: true },
          { label: "Normal Percentile", value: `${fmtNum(cdf * 100, 2)}%` },
        ],
      };
    },
  }),
  // 22. Survey Sample Size
  calcDef({
    slug: "sample-size-margin-of-error",
    hub: "education",
    title: "Survey Sample Size & Margin of Error Calculator",
    description: "Determine statistically valid survey sample size for a given population, confidence level, and margin of error.",
    keywords: ["sample size calculator", "survey margin of error"],
    fields: [
      numField("pop", "Population Size", 10000, { min: 10, step: 500 }),
      selField("conf", "Confidence Level", "1.96", [
        { label: "90% (Z = 1.645)", value: "1.645" },
        { label: "95% (Z = 1.96)", value: "1.96" },
        { label: "99% (Z = 2.576)", value: "2.576" },
      ]),
      numField("moe", "Margin of Error (%)", 5, { min: 0.5, max: 20, step: 0.5 }),
    ],
    compute(v) {
      const z = Number(v.conf ?? 1.96);
      const e = n(v.moe, 5) / 100;
      const p = 0.5;
      const n0 = (z * z * p * (1 - p)) / (e * e);
      const N = Math.max(10, n(v.pop, 10000));
      const finite = Math.ceil(n0 / (1 + (n0 - 1) / N));
      return {
        metrics: [
          { label: "Required Sample Size", value: fmtNum(finite, 0), highlight: true },
          { label: "Infinite Population Base", value: fmtNum(Math.ceil(n0), 0) },
        ],
      };
    },
  }),
  // 23. 4.0 GPA to 10.0 CGPA
  calcDef({
    slug: "gpa-4-to-10-scale-converter",
    hub: "education",
    title: "4.0 US GPA to 10.0 Indian CGPA & UK Honours Converter",
    description: "Convert between US 4.0 GPA, 10.0 CGPA, percentage, and UK degree classification for study abroad applications.",
    keywords: ["4.0 gpa to 10 cgpa converter", "us gpa to indian percentage"],
    fields: [
      numField("cgpa10", "Indian 10-Point CGPA (or enter 0–10)", 8.4, { min: 0, max: 10, step: 0.1 }),
    ],
    compute(v) {
      const cgpa = Math.min(10, Math.max(0, n(v.cgpa10, 8.4)));
      const gpa4 = Math.min(4, Math.max(0, (cgpa / 10) * 4.2));
      const pct = cgpa * 9.5;
      const uk = cgpa >= 7.5 ? "First Class Honours (1st)" : cgpa >= 6.5 ? "Upper Second (2:1)" : cgpa >= 5.5 ? "Lower Second (2:2)" : "Third Class";
      return {
        metrics: [
          { label: "Approx. US 4.0 GPA", value: fmtNum(gpa4, 2), highlight: true },
          { label: "CBSE / Std Percentage", value: `${fmtNum(pct, 1)}%` },
          { label: "UK Honours Equivalent", value: uk },
        ],
      };
    },
  }),
  // 24. Cost Per College Lecture
  calcDef({
    slug: "tuition-per-class-attendance-value",
    hub: "education",
    title: "Cost Per College Lecture & Skipped Class Value Calculator",
    description: "Calculate the true tuition cost of each individual lecture to stay motivated and value your class time.",
    keywords: ["cost per college class", "tuition per lecture"],
    fields: [
      numField("semesterTuition", "Semester Tuition Paid", 90000, { min: 1000, step: 2500 }),
      numField("courses", "Courses Taken This Semester", 5, { min: 1, max: 12 }),
      numField("classesPerCourse", "Lectures / Course / Semester", 36, { min: 5, max: 100 }),
    ],
    compute(v) {
      const totalClasses = Math.max(1, n(v.courses) * n(v.classesPerCourse));
      const perClass = n(v.semesterTuition) / totalClasses;
      return {
        metrics: [
          { label: "Cost Per Lecture", value: fmtNum(perClass, 0), highlight: true },
          { label: "Total Lectures in Semester", value: String(totalClasses) },
          { label: "Cost of Skipping 5 Classes", value: fmtNum(perClass * 5, 0) },
        ],
      };
    },
  }),
  // 25. Syllabus Study Planner
  calcDef({
    slug: "pomodoro-study-blocks-exam",
    hub: "education",
    title: "Syllabus Chapters to Daily Study Blocks Planner",
    description: "Divide remaining syllabus chapters and mock tests across days left until your exam with revision buffer.",
    keywords: ["syllabus study planner", "chapters per day calculator"],
    fields: [
      numField("chapters", "Chapters Remaining", 24, { min: 1, max: 200 }),
      numField("hrsPerChapter", "Avg Hours / Chapter", 3, { min: 0.5, max: 20, step: 0.5 }),
      numField("daysLeft", "Days Until Exam", 20, { min: 1, max: 365 }),
    ],
    compute(v) {
      const totalHrs = n(v.chapters) * n(v.hrsPerChapter);
      const dailyHrs = totalHrs / Math.max(1, n(v.daysLeft));
      const poms = Math.ceil((dailyHrs * 60) / 25);
      return {
        metrics: [
          { label: "Required Study / Day", value: `${fmtNum(dailyHrs, 1)} hrs/day`, highlight: true },
          { label: "Chapters / Day Pace", value: fmtNum(n(v.chapters) / Math.max(1, n(v.daysLeft)), 2) },
          { label: "25-Min Focus Blocks / Day", value: `${poms} blocks` },
        ],
      };
    },
  }),
];

export const global500Batch3Lifestyle: CalcToolDef[] = [
  // Productivity and Time Management (25)
  calcDef({
    slug: "meeting-cost-calculator",
    hub: "lifestyle",
    title: "Team Meeting Cost & Time-Waste Calculator",
    description: "Calculate the true dollar/rupee cost of a meeting from attendee count, average hourly rate, and duration.",
    keywords: ["meeting cost calculator", "cost of a meeting"],
    fields: [
      numField("attendees", "Number of Attendees", 6, { min: 1, max: 100 }),
      numField("avgHourly", "Average Hourly Cost / Person", 1200, { min: 50, step: 100 }),
      numField("mins", "Meeting Duration (Minutes)", 45, { min: 5, max: 480, step: 5 }),
      numField("perMonth", "Meetings / Month", 4, { min: 1, max: 60 }),
    ],
    compute(v) {
      const costOne = n(v.attendees) * n(v.avgHourly) * (n(v.mins) / 60);
      const annual = costOne * n(v.perMonth) * 12;
      return {
        metrics: [
          { label: "Cost of This Meeting", value: fmtNum(costOne, 0), highlight: true },
          { label: "Person-Hours Consumed", value: `${fmtNum(n(v.attendees) * (n(v.mins) / 60), 1)} hrs` },
          { label: "Annual Recurring Cost", value: fmtNum(annual, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "sprint-capacity-story-points",
    hub: "lifestyle",
    title: "Agile Sprint Capacity & Velocity Estimator",
    description: "Calculate realistic team sprint capacity after PTO, holidays, focus factor, and meeting overhead.",
    keywords: ["sprint capacity calculator", "agile velocity planner"],
    fields: [
      numField("devs", "Team Engineers", 5, { min: 1, max: 50 }),
      numField("sprintDays", "Sprint Working Days", 10, { min: 1, max: 30 }),
      numField("ptoDays", "Total Team PTO + Holiday Days", 3, { min: 0, max: 100 }),
      numField("focusPct", "Focus Factor (% excl. ceremonies/bugs)", 75, { min: 30, max: 100, step: 5 }),
    ],
    compute(v) {
      const rawDays = n(v.devs) * n(v.sprintDays);
      const netDays = Math.max(0, rawDays - n(v.ptoDays));
      const effectiveDays = netDays * (n(v.focusPct) / 100);
      return {
        metrics: [
          { label: "Effective Focus Person-Days", value: `${fmtNum(effectiveDays, 1)} days`, highlight: true },
          { label: "Net Engineering Hours (6h/d)", value: `${fmtNum(effectiveDays * 6, 0)} hrs` },
          { label: "Availability Ratio", value: `${fmtNum((netDays / Math.max(1, rawDays)) * 100, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "eisenhower-priority-scorer",
    hub: "lifestyle",
    title: "Task Priority Scorer (Impact × Urgency / Effort)",
    description: "Score any task using ICE/RICE and Eisenhower urgency-importance weights to decide Do, Schedule, Delegate, or Drop.",
    keywords: ["rice priority score calculator", "eisenhower matrix scorer"],
    fields: [
      numField("reach", "Reach / Users Affected (1–10)", 7, { min: 1, max: 10 }),
      numField("impact", "Impact (1 Low – 10 Massive)", 8, { min: 1, max: 10 }),
      numField("confidence", "Confidence (%)", 80, { min: 10, max: 100, step: 10 }),
      numField("effort", "Effort (Person-Days)", 3, { min: 0.5, max: 100, step: 0.5 }),
    ],
    compute(v) {
      const rice = (n(v.reach) * n(v.impact) * (n(v.confidence) / 100)) / Math.max(0.25, n(v.effort));
      const tier = rice >= 15 ? "P0 — Do Immediately" : rice >= 6 ? "P1 — Schedule Next" : "P2 — Backlog / Delegate";
      return {
        metrics: [
          { label: "RICE Priority Score", value: fmtNum(rice, 2), highlight: true },
          { label: "Recommended Action", value: tier },
        ],
      };
    },
  }),
  calcDef({
    slug: "deep-work-ratio-calculator",
    hub: "lifestyle",
    title: "Weekly Deep Work vs Shallow Work Ratio Analyzer",
    description: "Measure the percentage of your workweek spent on uninterrupted deep work vs meetings, email, and chat.",
    keywords: ["deep work ratio calculator", "focus time percentage"],
    fields: [
      numField("deepHrs", "Uninterrupted Deep Work (hrs/wk)", 14, { min: 0, max: 80 }),
      numField("meetingHrs", "Meetings & Syncs (hrs/wk)", 12, { min: 0, max: 80 }),
      numField("adminHrs", "Email, Slack & Admin (hrs/wk)", 14, { min: 0, max: 80 }),
    ],
    compute(v) {
      const tot = Math.max(1, n(v.deepHrs) + n(v.meetingHrs) + n(v.adminHrs));
      const ratio = (n(v.deepHrs) / tot) * 100;
      return {
        metrics: [
          { label: "Deep Work Ratio", value: `${fmtNum(ratio, 1)}%`, highlight: true },
          { label: "Total Workweek", value: `${fmtNum(tot, 1)} hrs` },
          { label: "Benchmark", value: ratio >= 40 ? "Strong Maker Schedule" : "Meeting/Admin Heavy" },
        ],
      };
    },
  }),
  calcDef({
    slug: "context-switching-time-loss",
    hub: "lifestyle",
    title: "Context Switching & Multitasking Productivity Loss Calculator",
    description: "Estimate weekly hours lost to task-switching and notification interruptions using cognitive recovery penalties.",
    keywords: ["context switching cost", "multitasking time loss"],
    fields: [
      numField("interruptsDay", "Interruptions / Context Switches / Day", 12, { min: 0, max: 100 }),
      numField("recoveryMins", "Refocus Penalty / Switch (Minutes)", 15, { min: 1, max: 45 }),
      numField("workDays", "Workdays / Week", 5, { min: 1, max: 7 }),
    ],
    compute(v) {
      const hrsWk = (n(v.interruptsDay) * n(v.recoveryMins) * n(v.workDays)) / 60;
      return {
        metrics: [
          { label: "Weekly Focus Lost", value: `${fmtNum(hrsWk, 1)} hrs/wk`, highlight: true },
          { label: "Annual Lost Workdays (8h)", value: `${fmtNum((hrsWk * 50) / 8, 0)} days/yr` },
        ],
      };
    },
  }),
  calcDef({
    slug: "automation-roi-time-saved",
    hub: "lifestyle",
    title: "Task Automation ROI & Time Break-Even Calculator (XKCD)",
    description: "Calculate how much time is worth investing to automate or script a recurring manual task over 1–5 years.",
    keywords: ["automation time saved calculator", "is it worth automating"],
    fields: [
      numField("minsSavedPerRun", "Minutes Saved Per Run", 10, { min: 0.5, step: 1 }),
      numField("runsPerWeek", "Times Task Runs / Week", 5, { min: 0.2, step: 1 }),
      numField("buildHrs", "Hours Needed to Build Automation", 6, { min: 0.5, step: 0.5 }),
      numField("horizonYrs", "Horizon (Years)", 3, { min: 1, max: 10 }),
    ],
    compute(v) {
      const hrsSavedYr = (n(v.minsSavedPerRun) * n(v.runsPerWeek) * 52) / 60;
      const totalSaved = hrsSavedYr * n(v.horizonYrs);
      const paybackWeeks = n(v.buildHrs) / Math.max(0.01, (n(v.minsSavedPerRun) * n(v.runsPerWeek)) / 60);
      return {
        metrics: [
          { label: `Net Time Saved (${n(v.horizonYrs)}y)`, value: `${fmtNum(totalSaved - n(v.buildHrs), 1)} hrs`, highlight: true },
          { label: "Break-Even Time", value: `${fmtNum(paybackWeeks, 1)} weeks` },
          { label: "Verdict", value: totalSaved > n(v.buildHrs) ? "Worth Automating" : "Keep Manual" },
        ],
      };
    },
  }),
  calcDef({
    slug: "project-pert-three-point",
    hub: "lifestyle",
    title: "PERT Three-Point Project Effort & Buffer Estimator",
    description: "Compute expected duration (O + 4M + P)/6 and standard deviation risk buffer for project deadlines.",
    keywords: ["pert estimate calculator", "three point estimation"],
    fields: [
      numField("optimistic", "Optimistic Estimate (O, days)", 4, { min: 0.5, step: 0.5 }),
      numField("mostLikely", "Most Likely Estimate (M, days)", 7, { min: 0.5, step: 0.5 }),
      numField("pessimistic", "Pessimistic Estimate (P, days)", 14, { min: 0.5, step: 0.5 }),
    ],
    compute(v) {
      const expected = (n(v.optimistic) + 4 * n(v.mostLikely) + n(v.pessimistic)) / 6;
      const sd = Math.abs(n(v.pessimistic) - n(v.optimistic)) / 6;
      return {
        metrics: [
          { label: "Expected Duration (PERT)", value: `${fmtNum(expected, 1)} days`, highlight: true },
          { label: "Safe 95% Deadline (+2σ)", value: `${fmtNum(expected + 2 * sd, 1)} days` },
          { label: "Uncertainty (σ)", value: `±${fmtNum(sd, 1)} days` },
        ],
      };
    },
  }),
  calcDef({
    slug: "typing-time-saved-wpm",
    hub: "lifestyle",
    title: "Typing Speed Upgrade Time-Saved Calculator",
    description: "See how many hours per year you save by improving typing speed from 40 WPM to 70+ WPM.",
    keywords: ["typing speed time saved", "wpm productivity gain"],
    fields: [
      numField("wordsDay", "Words Typed Per Workday", 2500, { min: 100, step: 250 }),
      numField("oldWpm", "Current Speed (WPM)", 40, { min: 10, max: 150 }),
      numField("newWpm", "Target Speed (WPM)", 70, { min: 15, max: 180 }),
    ],
    compute(v) {
      const oldMins = n(v.wordsDay) / Math.max(5, n(v.oldWpm));
      const newMins = n(v.wordsDay) / Math.max(5, n(v.newWpm));
      const savedYrHrs = ((oldMins - newMins) * 250) / 60;
      return {
        metrics: [
          { label: "Hours Saved Per Year", value: `${fmtNum(savedYrHrs, 1)} hrs/yr`, highlight: true },
          { label: "Minutes Saved / Day", value: `${fmtNum(oldMins - newMins, 1)} mins` },
        ],
      };
    },
  }),
  calcDef({
    slug: "email-inbox-triage-time",
    hub: "lifestyle",
    title: "Daily Email & Slack Triage Time Cost Calculator",
    description: "Quantify weekly hours and annual salary equivalent spent reading and replying to messages.",
    keywords: ["email time cost calculator", "inbox triage hours"],
    fields: [
      numField("emailsDay", "Emails / Threads Handled / Day", 45, { min: 0, step: 5 }),
      numField("minsPerEmail", "Avg Minutes / Message", 2, { min: 0.2, step: 0.5 }),
      numField("hourlyVal", "Your Hourly Rate", 800, { min: 50, step: 50 }),
    ],
    compute(v) {
      const hrsWk = (n(v.emailsDay) * n(v.minsPerEmail) * 5) / 60;
      const annualCost = hrsWk * 50 * n(v.hourlyVal);
      return {
        metrics: [
          { label: "Weekly Inbox Hours", value: `${fmtNum(hrsWk, 1)} hrs/wk`, highlight: true },
          { label: "Annual Time Value", value: fmtNum(annualCost, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "remote-vs-office-time-savings",
    hub: "lifestyle",
    title: "Remote Work vs Office Weekly Time & Cost Savings",
    description: "Calculate annual hours and money saved by working hybrid or remote instead of 5-day office commutes.",
    keywords: ["remote work savings calculator", "wfh vs office"],
    fields: [
      numField("wfhDays", "Remote / WFH Days Per Week", 3, { min: 1, max: 5 }),
      numField("commuteMins", "Round-Trip Commute (Mins/Day)", 80, { min: 10, step: 10 }),
      numField("dailyOfficeCost", "Daily Transit + Lunch + Coffee Saved", 350, { min: 0, step: 50 }),
    ],
    compute(v) {
      const hrsYr = (n(v.wfhDays) * n(v.commuteMins) * 50) / 60;
      const moneyYr = n(v.wfhDays) * n(v.dailyOfficeCost) * 50;
      return {
        metrics: [
          { label: "Annual Commute Hours Saved", value: `${fmtNum(hrsYr, 0)} hrs/yr`, highlight: true },
          { label: "Annual Cash Saved", value: fmtNum(moneyYr, 0) },
          { label: "Full 24h Days Reclaimed", value: `${fmtNum(hrsYr / 24, 1)} days` },
        ],
      };
    },
  }),
  calcDef({
    slug: "freelance-scope-creep-buffer",
    hub: "lifestyle",
    title: "Scope Creep & Extra Revision-Round Profitability Impact",
    description: "Measure how unpaid client revisions and extra scope hours erode your effective hourly rate.",
    keywords: ["scope creep impact calculator", "unpaid revisions hourly rate"],
    fields: [
      numField("projectFee", "Fixed Project Fee", 45000, { min: 1000, step: 1000 }),
      numField("quotedHrs", "Originally Quoted Hours", 30, { min: 1 }),
      numField("extraHrs", "Unpaid Scope Creep / Revision Hours", 15, { min: 0 }),
    ],
    compute(v) {
      const plannedRate = n(v.projectFee) / Math.max(1, n(v.quotedHrs));
      const actualRate = n(v.projectFee) / Math.max(1, n(v.quotedHrs) + n(v.extraHrs));
      const dropPct = ((plannedRate - actualRate) / Math.max(1, plannedRate)) * 100;
      return {
        metrics: [
          { label: "Actual Effective Hourly Rate", value: fmtNum(actualRate, 0), highlight: true },
          { label: "Planned Hourly Rate", value: fmtNum(plannedRate, 0) },
          { label: "Hourly Rate Erosion", value: `-${fmtNum(dropPct, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "parkinson-deadline-chunker",
    hub: "lifestyle",
    title: "Milestone & Deliverable Chunking Timeline Builder",
    description: "Split a multi-week project into Research, Draft, Build, Review, and Buffer phases with exact target dates.",
    keywords: ["project milestone planner", "deadline chunking calculator"],
    fields: [
      { id: "startDate", label: "Kickoff Date", type: "date", defaultValue: "2026-12-26" },
      numField("totalDays", "Total Project Days", 30, { min: 5, max: 365 }),
    ],
    compute(v) {
      const start = parseSafeDate(v.startDate, "2026-12-26");
      if (!start) return { metrics: [], error: "Please enter a valid kickoff date (YYYY-MM-DD)." };
      const tot = clamp(n(v.totalDays, 30), 5, 3650);
      const phases = [
        { name: "1. Discovery & Spec (15%)", pct: 0.15 },
        { name: "2. Core Build / Draft (45%)", pct: 0.6 },
        { name: "3. QA, Review & Polish (25%)", pct: 0.85 },
        { name: "4. Launch Buffer (15%)", pct: 1.0 },
      ];
      const rows = phases.map((ph) => {
        const d = new Date(start);
        d.setUTCDate(d.getUTCDate() + Math.round(tot * ph.pct));
        return [ph.name, d.toISOString().slice(0, 10)];
      });
      return {
        metrics: [
          { label: "Core Build Due", value: String(rows[1][1]), highlight: true },
          { label: "Final Delivery Date", value: String(rows[3][1]) },
        ],
        schedule: { headers: ["Phase", "Target Completion"], rows },
      };
    },
  }),
  calcDef({
    slug: "podcast-audiobook-queue-time",
    hub: "lifestyle",
    title: "Podcast & Audiobook Queue Completion Time Calculator",
    description: "Find how many days it takes to finish an audiobook or podcast backlog at your daily listening minutes and speed.",
    keywords: ["audiobook completion calculator", "podcast queue time"],
    fields: [
      numField("queueHours", "Total Audio Backlog (Hours)", 14, { min: 0.5, step: 0.5 }),
      numField("speed", "Playback Speed (e.g. 1.25 or 1.5)", 1.25, { min: 0.75, max: 3, step: 0.25 }),
      numField("dailyMins", "Daily Listening (Minutes)", 35, { min: 5, max: 300, step: 5 }),
    ],
    compute(v) {
      const effectiveMins = (n(v.queueHours) * 60) / Math.max(0.5, n(v.speed, 1.25));
      const days = effectiveMins / Math.max(5, n(v.dailyMins));
      return {
        metrics: [
          { label: "Days to Clear Backlog", value: `${Math.ceil(days)} days`, highlight: true },
          { label: "Actual Listening Time", value: `${fmtNum(effectiveMins / 60, 1)} hrs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "meeting-agenda-timebox-planner",
    hub: "lifestyle",
    title: "Meeting Agenda Timebox & Q&A Buffer Allocator",
    description: "Allocate intro, topic blocks, decision time, and Q&A minutes cleanly inside a 30, 45, or 60-minute meeting.",
    keywords: ["meeting agenda timebox", "meeting time allocator"],
    fields: [
      numField("totalMins", "Meeting Length (Minutes)", 45, { min: 15, max: 180, step: 5 }),
      numField("topics", "Main Agenda Topics", 3, { min: 1, max: 10 }),
    ],
    compute(v) {
      const tot = n(v.totalMins, 45);
      const intro = Math.max(2, Math.round(tot * 0.1));
      const wrap = Math.max(5, Math.round(tot * 0.15));
      const perTopic = Math.floor((tot - intro - wrap) / Math.max(1, n(v.topics, 3)));
      return {
        metrics: [
          { label: "Minutes Per Topic", value: `${perTopic} mins`, highlight: true },
          { label: "Intro / Context", value: `${intro} mins` },
          { label: "Decisions & Next Steps", value: `${wrap} mins` },
        ],
      };
    },
  }),
  calcDef({
    slug: "weekly-time-audit-168-hours",
    hub: "lifestyle",
    title: "168-Hour Weekly Time Budget Audit",
    description: "Account for all 168 hours in your week across sleep, work, commute, chores, fitness, and free time.",
    keywords: ["168 hour week calculator", "weekly time budget"],
    fields: [
      numField("sleepDay", "Sleep (hrs/day)", 7.5, { min: 3, max: 12, step: 0.5 }),
      numField("workWk", "Work + Commute (hrs/week)", 48, { min: 0, max: 100 }),
      numField("choresWk", "Chores, Meals & Errands (hrs/week)", 14, { min: 0, max: 60 }),
      numField("fitnessWk", "Fitness & Health (hrs/week)", 5, { min: 0, max: 40 }),
    ],
    compute(v) {
      const sleepWk = n(v.sleepDay) * 7;
      const used = sleepWk + n(v.workWk) + n(v.choresWk) + n(v.fitnessWk);
      const free = 168 - used;
      return {
        metrics: [
          { label: "Uncommitted Free Time", value: `${fmtNum(free, 1)} hrs/wk`, highlight: true },
          { label: "Daily Free Time Avg", value: `${fmtNum(free / 7, 1)} hrs/day` },
          { label: "Sleep Share", value: `${fmtNum((sleepWk / 168) * 100, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "decision-weighted-matrix-scorer",
    hub: "lifestyle",
    title: "Weighted Decision Comparison Matrix Scorer",
    description: "Compare Option A vs Option B objectively across weighted criteria like Cost, Quality, Speed, and Risk.",
    keywords: ["weighted decision matrix", "option comparison scorer"],
    fields: [
      numField("wCost", "Cost Weight (1–5)", 4, { min: 1, max: 5 }),
      numField("aCost", "Option A Cost Score (1–10)", 8, { min: 1, max: 10 }),
      numField("bCost", "Option B Cost Score (1–10)", 6, { min: 1, max: 10 }),
      numField("wQual", "Quality Weight (1–5)", 5, { min: 1, max: 5 }),
      numField("aQual", "Option A Quality Score (1–10)", 7, { min: 1, max: 10 }),
      numField("bQual", "Option B Quality Score (1–10)", 9, { min: 1, max: 10 }),
    ],
    compute(v) {
      const scoreA = n(v.wCost) * n(v.aCost) + n(v.wQual) * n(v.aQual);
      const scoreB = n(v.wCost) * n(v.bCost) + n(v.wQual) * n(v.bQual);
      return {
        metrics: [
          { label: "Winner", value: scoreA > scoreB ? "Option A" : scoreB > scoreA ? "Option B" : "Tie", highlight: true },
          { label: "Option A Weighted Score", value: String(scoreA) },
          { label: "Option B Weighted Score", value: String(scoreB) },
        ],
      };
    },
  }),
  calcDef({
    slug: "okr-key-result-progress",
    hub: "lifestyle",
    title: "OKR Key Result Weighted Progress & Score Calculator",
    description: "Compute overall Objective attainment (0.0–1.0) from up to four weighted Key Results.",
    keywords: ["okr progress calculator", "key result score"],
    fields: [
      numField("kr1", "KR 1 Progress (%)", 85, { min: 0, max: 120 }),
      numField("kr2", "KR 2 Progress (%)", 70, { min: 0, max: 120 }),
      numField("kr3", "KR 3 Progress (%)", 60, { min: 0, max: 120 }),
    ],
    compute(v) {
      const avg = (n(v.kr1) + n(v.kr2) + n(v.kr3)) / 3;
      const score = avg / 100;
      const grade = score >= 0.7 ? "On Track (0.7+ Target)" : score >= 0.4 ? "Needs Focus" : "At Risk";
      return {
        metrics: [
          { label: "OKR Score (0.0–1.0)", value: fmtNum(score, 2), highlight: true },
          { label: "Overall Attainment", value: `${fmtNum(avg, 1)}%` },
          { label: "Status", value: grade },
        ],
      };
    },
  }),
  calcDef({
    slug: "backlog-burndown-eta",
    hub: "lifestyle",
    title: "Task Backlog Burndown & Completion ETA Calculator",
    description: "Predict exact completion date for a ticket or task backlog based on weekly throughput and incoming rate.",
    keywords: ["backlog burndown eta", "ticket queue completion date"],
    fields: [
      numField("openTasks", "Current Open Backlog Tasks", 120, { min: 1 }),
      numField("donePerWeek", "Tasks Completed / Week", 25, { min: 1 }),
      numField("newPerWeek", "New Tasks Added / Week", 10, { min: 0 }),
    ],
    compute(v) {
      const netBurn = n(v.donePerWeek) - n(v.newPerWeek);
      if (netBurn <= 0) {
        return { metrics: [{ label: "Backlog Status", value: "Growing / Stalled (Incoming >= Done)", highlight: true }] };
      }
      const weeks = n(v.openTasks) / netBurn;
      return {
        metrics: [
          { label: "Weeks to Clear Backlog", value: `${fmtNum(weeks, 1)} weeks`, highlight: true },
          { label: "Net Weekly Burn", value: `${netBurn} tasks/wk` },
        ],
      };
    },
  }),
  calcDef({
    slug: "burnout-work-life-balance-index",
    hub: "lifestyle",
    title: "Weekly Work-Life Balance & Recovery Ratio Checker",
    description: "Evaluate weekly work hours, overtime, sleep, and unplugged rest days to spot overwork risk early.",
    keywords: ["work life balance calculator", "overtime burnout check"],
    fields: [
      numField("workHrs", "Total Weekly Work Hours", 52, { min: 5, max: 110 }),
      numField("sleepAvg", "Avg Nightly Sleep (Hours)", 6.5, { min: 3, max: 12, step: 0.5 }),
      numField("restDays", "Fully Unplugged Days / Week", 1, { min: 0, max: 7 }),
    ],
    compute(v) {
      const ot = Math.max(0, n(v.workHrs) - 40);
      const score = Math.max(0, Math.min(100, 100 - ot * 2 - Math.max(0, 7.5 - n(v.sleepAvg)) * 12 + n(v.restDays) * 5));
      return {
        metrics: [
          { label: "Recovery & Balance Score", value: `${fmtNum(score, 0)} / 100`, highlight: true },
          { label: "Weekly Overtime", value: `${ot} hrs` },
          { label: "Risk Level", value: score >= 75 ? "Sustainable" : score >= 50 ? "Moderate Strain" : "High Burnout Risk" },
        ],
      };
    },
  }),
  calcDef({
    slug: "content-batching-time-estimator",
    hub: "lifestyle",
    title: "Content & Writing Batching Schedule Estimator",
    description: "Estimate weekly hours needed to research, draft, edit, and publish articles, newsletters, or scripts.",
    keywords: ["content batching calculator", "writing schedule estimator"],
    fields: [
      numField("pieces", "Articles / Scripts / Week", 3, { min: 1, max: 50 }),
      numField("minsResearch", "Research & Outline / Piece (Mins)", 30, { min: 5, step: 5 }),
      numField("minsDraft", "Drafting / Piece (Mins)", 60, { min: 10, step: 10 }),
      numField("minsEdit", "Editing & Publishing / Piece (Mins)", 25, { min: 5, step: 5 }),
    ],
    compute(v) {
      const perPiece = n(v.minsResearch) + n(v.minsDraft) + n(v.minsEdit);
      const wkHrs = (perPiece * n(v.pieces)) / 60;
      return {
        metrics: [
          { label: "Weekly Production Hours", value: `${fmtNum(wkHrs, 1)} hrs/wk`, highlight: true },
          { label: "Time Per Piece", value: `${perPiece} mins` },
        ],
      };
    },
  }),
  calcDef({
    slug: "commute-podcast-learning-hours",
    hub: "lifestyle",
    title: "Annual Commute-to-Learning Hours Converter",
    description: "Calculate how many books or courses you can complete per year using your daily commute audio time.",
    keywords: ["commute learning calculator", "books per year commute"],
    fields: [
      numField("dailyMins", "Daily Audio Learning (Minutes)", 40, { min: 5, max: 300, step: 5 }),
      numField("daysWeek", "Days Per Week", 5, { min: 1, max: 7 }),
      numField("avgBookHrs", "Avg Audiobook Length (Hours)", 8, { min: 2, max: 30 }),
    ],
    compute(v) {
      const hrsYr = (n(v.dailyMins) * n(v.daysWeek) * 50) / 60;
      const books = hrsYr / Math.max(1, n(v.avgBookHrs));
      return {
        metrics: [
          { label: "Audiobooks / Year", value: `${fmtNum(books, 1)} books`, highlight: true },
          { label: "Annual Learning Hours", value: `${fmtNum(hrsYr, 0)} hrs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "delegation-hourly-value-check",
    hub: "lifestyle",
    title: "Should You Delegate or Do It Yourself? (Hourly Value Check)",
    description: "Compare your effective hourly rate against outsourcing cost to decide whether to delegate a chore or task.",
    keywords: ["delegation roi calculator", "outsource vs diy time value"],
    fields: [
      numField("yourHourly", "Your Effective Hourly Value", 1500, { min: 50, step: 100 }),
      numField("taskHours", "Hours Task Takes You", 3, { min: 0.25, step: 0.25 }),
      numField("outsourceCost", "Cost to Outsource / Hire", 1200, { min: 0, step: 100 }),
    ],
    compute(v) {
      const diyCost = n(v.yourHourly) * n(v.taskHours);
      const netGain = diyCost - n(v.outsourceCost);
      return {
        metrics: [
          { label: "Recommendation", value: netGain > 0 ? "Delegate / Outsource" : "Do It Yourself", highlight: true },
          { label: "Your Time Opportunity Cost", value: fmtNum(diyCost, 0) },
          { label: "Net Value Gained", value: fmtNum(Math.abs(netGain), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "kanban-wip-limit-calculator",
    hub: "lifestyle",
    title: "Kanban WIP Limit & Little's Law Cycle Time Calculator",
    description: "Use Little's Law (Lead Time = WIP / Throughput) to optimize team work-in-progress limits.",
    keywords: ["littles law wip calculator", "kanban cycle time"],
    fields: [
      numField("wip", "Current Work-In-Progress (Items)", 18, { min: 1, max: 200 }),
      numField("throughputWeek", "Team Throughput (Items / Week)", 6, { min: 0.5, step: 0.5 }),
    ],
    compute(v) {
      const leadWeeks = n(v.wip) / Math.max(0.1, n(v.throughputWeek));
      return {
        metrics: [
          { label: "Avg Lead Time", value: `${fmtNum(leadWeeks, 2)} wks (${fmtNum(leadWeeks * 7, 1)} days)`, highlight: true },
          { label: "Cycle Time at Half WIP", value: `${fmtNum(leadWeeks * 3.5, 1)} days` },
        ],
      };
    },
  }),
  calcDef({
    slug: "focus-playlist-session-matcher",
    hub: "lifestyle",
    title: "Work Block & Break Ratio (52/17, 90/20, 25/5) Planner",
    description: "Plan a full workday using 25/5 Pomodoro, 52/17 DeskTime, or 90/20 Ultradian focus cycles.",
    keywords: ["ultradian rhythm work planner", "52 17 rule calculator"],
    fields: [
      numField("availableHrs", "Available Workday Hours", 6, { min: 1, max: 14, step: 0.5 }),
      selField("method", "Focus Rhythm", "52-17", [
        { label: "52/17 DeskTime Rule", value: "52-17" },
        { label: "90/20 Ultradian Cycle", value: "90-20" },
        { label: "25/5 Pomodoro", value: "25-5" },
      ]),
    ],
    compute(v) {
      const [w, b] = s(v.method, "52-17").split("-").map(Number);
      const cycleMins = w + b;
      const cycles = Math.floor((n(v.availableHrs) * 60) / cycleMins);
      return {
        metrics: [
          { label: "Completed Focus Cycles", value: `${cycles} cycles`, highlight: true },
          { label: "Deep Focus Minutes", value: `${cycles * w} mins` },
          { label: "Rest / Break Minutes", value: `${cycles * b} mins` },
        ],
      };
    },
  }),
  calcDef({
    slug: "yearly-goal-daily-increment",
    hub: "lifestyle",
    title: "1% Better Daily Compounding & Annual Goal Splitter",
    description: "Break an annual target (pages, sales, workouts, code commits) into daily, weekly, and monthly quotas.",
    keywords: ["annual goal daily breakdown", "1 percent better compounding"],
    fields: [
      numField("annualGoal", "Annual Target Quantity", 3650, { min: 1, step: 50 }),
      numField("activeDaysWeek", "Active Days / Week", 5, { min: 1, max: 7 }),
    ],
    compute(v) {
      const totDays = n(v.activeDaysWeek) * 52;
      const perActiveDay = n(v.annualGoal) / Math.max(1, totDays);
      return {
        metrics: [
          { label: "Target Per Active Day", value: fmtNum(perActiveDay, 2), highlight: true },
          { label: "Weekly Quota", value: fmtNum(n(v.annualGoal) / 52, 1) },
          { label: "Monthly Quota", value: fmtNum(n(v.annualGoal) / 12, 1) },
        ],
      };
    },
  }),
];
