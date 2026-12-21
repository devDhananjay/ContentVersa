export const BIODATA_PATH = "/shaadiverse";
export const RESUME_MAKER_PATH = "/tools/resume-maker";

export type ResumeEntry = {
  title: string;
  organisation: string;
  dates: string;
  details: string;
};

export type Resume = {
  name: string;
  role: string;
  email: string;
  phone: string;
  location: string;
  portfolio: string;
  summary: string;
  skills: string;
  experience: ResumeEntry[];
  education: ResumeEntry[];
  projects: ResumeEntry[];
};

export const emptyResumeEntry: ResumeEntry = { title: "", organisation: "", dates: "", details: "" };

export function resumeLines(value: string) {
  return value.split(/\r?\n/).map((line) => line.replace(/^\s*[•\-–]\s+/, "").trim()).filter(Boolean);
}

export function resumeSkills(value: string) {
  const skills = value.split(/[,;|\n]/).map((skill) => skill.trim()).filter(Boolean);
  return skills.filter((skill, index) => skills.findIndex((item) => item.toLowerCase() === skill.toLowerCase()) === index);
}

export function filledEntries(entries: ResumeEntry[]) {
  return entries.filter((entry) => Object.values(entry).some((value) => value.trim()));
}

export function resumeText(resume: Resume) {
  const group = (heading: string, entries: ResumeEntry[]) => filledEntries(entries).length
    ? [heading, ...filledEntries(entries).map((entry) =>
      [[entry.title, entry.organisation, entry.dates].map((v) => v.trim()).filter(Boolean).join(" | "),
        ...resumeLines(entry.details).map((line) => "- " + line)].filter(Boolean).join("\n")).filter(Boolean)]
    : [];
  return [
    [resume.name, resume.role, [resume.email, resume.phone, resume.location, resume.portfolio].filter(Boolean).join(" | ")].filter(Boolean).join("\n"),
    resume.summary.trim() ? "Summary\n" + resume.summary.trim() : "",
    resumeSkills(resume.skills).length ? "Skills\n" + resumeSkills(resume.skills).join(", ") : "",
    group("Experience", resume.experience).join("\n"),
    group("Projects", resume.projects).join("\n"),
    group("Education", resume.education).join("\n"),
  ].filter(Boolean).join("\n\n");
}

const jobTerms = [
  "Microsoft Excel", "Excel", "Google Sheets", "Power BI", "Tableau", "SQL", "Python", "Java", "JavaScript", "TypeScript",
  "React", "Next.js", "Node.js", "C++", "C#", ".NET", "AWS", "Azure", "Docker", "Kubernetes", "Git", "Figma",
  "UI design", "UX research", "SEO", "Google Analytics", "Google Ads", "CRM", "Salesforce", "SAP", "Tally",
  "financial reporting", "bookkeeping", "GST", "data analysis", "project management", "stakeholder management",
  "customer service", "communication", "team leadership", "inventory management", "quality assurance",
  "content writing", "recruitment", "payroll", "market research", "digital marketing", "negotiation",
];

const word = /[\p{L}\p{N}_]/u;

function hasTerm(text: string, term: string) {
  const normalized = text.toLowerCase().replace(/\s+/g, " ");
  const query = term.toLowerCase().replace(/\s+/g, " ").trim();
  if (!query) return false;
  let match = normalized.indexOf(query);
  while (match !== -1) {
    if (!word.test(normalized[match - 1] ?? "") && !word.test(normalized[match + query.length] ?? "")) return true;
    match = normalized.indexOf(query, match + query.length);
  }
  return false;
}

export function assessResume(resume: Resume, jobDescription: string, targetSkills: string) {
  const entries = [...filledEntries(resume.experience), ...filledEntries(resume.projects)];
  const achievements = entries.flatMap((entry) => resumeLines(entry.details));
  const skills = resumeSkills(resume.skills);
  const checks = [
    { name: "Full name", points: 10, passed: !!resume.name.trim(), tip: "Add your full name as the first line." },
    { name: "Contact details", points: 15, passed: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resume.email.trim()) && resume.phone.replace(/\D/g, "").length >= 7, tip: "Include a valid email and a reachable phone number." },
    { name: "Target role", points: 10, passed: !!resume.role.trim(), tip: "Use a clear target role at the top, such as Financial Analyst." },
    { name: "Professional summary", points: 10, passed: resume.summary.trim().split(/\s+/).length >= 12, tip: "Write 2–3 lines about your experience and the value you bring." },
    { name: "Relevant skills", points: 15, passed: skills.length >= 3, tip: "List at least three skills you can demonstrate." },
    { name: "Experience or projects", points: 20, passed: entries.some((entry) => !!entry.title.trim() && !!entry.details.trim()), tip: "Add a role or project title and what you accomplished. Projects count if you are a fresher." },
    { name: "Evidence of impact", points: 10, passed: achievements.some((line) => /\d/.test(line)), tip: "Where accurate, add a number to show scale, time saved, quality, or results. Avoid inventing metrics." },
    { name: "Education", points: 10, passed: resume.education.some((entry) => !!entry.title.trim() && !!entry.organisation.trim()), tip: "Include your qualification and institution." },
  ];
  const text = resumeText(resume);
  const requested = resumeSkills(targetSkills);
  const terms = requested.length ? requested.slice(0, 20) : jobTerms
    .filter((term) => hasTerm(jobDescription, term))
    .filter((term, _, all) => !all.some((other) => other !== term && hasTerm(other, term)))
    .slice(0, 20);
  const matched = terms.filter((term) => hasTerm(text, term));
  return {
    checks,
    score: checks.reduce((score, check) => score + (check.passed ? check.points : 0), 0),
    matched,
    missing: terms.filter((term) => !matched.includes(term)),
    keywordScore: terms.length ? Math.round(matched.length / terms.length * 100) : null,
  };
}
