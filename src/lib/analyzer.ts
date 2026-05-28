import { GoogleGenerativeAI } from "@google/generative-ai";
import type { AnalysisResult, CategoryScore, JobMatch } from "./types";

const ACTION_VERBS = [
  "achieved", "built", "created", "designed", "developed", "implemented",
  "improved", "increased", "led", "managed", "optimized", "reduced",
  "launched", "delivered", "coordinated", "analyzed", "automated",
];

const SECTION_KEYWORDS: Record<string, string[]> = {
  experience: ["experience", "employment", "work history", "professional"],
  education: ["education", "academic", "degree", "university", "college"],
  skills: ["skills", "technologies", "technical", "competencies", "tools"],
  projects: ["projects", "portfolio", "personal projects"],
};

function clamp(n: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, Math.round(n)));
}

function countMatches(text: string, patterns: RegExp[]): number {
  return patterns.reduce((sum, p) => sum + (text.match(p)?.length ?? 0), 0);
}

export function analyzeResumeSmart(text: string, jobDescription?: string): AnalysisResult {
  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const hasEmail = /\b[\w.-]+@[\w.-]+\.\w{2,}\b/i.test(text);
  const hasPhone = /(\+?\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{3,4}/.test(text);
  const hasLinkedIn = /linkedin\.com/i.test(text);

  const contactScore = clamp(
    (hasEmail ? 40 : 0) + (hasPhone ? 35 : 0) + (hasLinkedIn ? 25 : 0)
  );

  const sectionsFound = Object.entries(SECTION_KEYWORDS).filter(([, keys]) =>
    keys.some((k) => lower.includes(k))
  ).length;
  const structureScore = clamp((sectionsFound / 4) * 100);

  const metricsCount = countMatches(text, [
    /\d+%/g,
    /\$\d+/g,
    /\d+\+?\s*(users|clients|customers|projects|team members)/gi,
    /increased|decreased|reduced|grew|saved/gi,
  ]);
  const actionVerbCount = ACTION_VERBS.filter((v) =>
    new RegExp(`\\b${v}\\b`, "i").test(text)
  ).length;
  const contentScore = clamp(
    Math.min(40, metricsCount * 10) +
      Math.min(35, actionVerbCount * 5) +
      (wordCount >= 200 && wordCount <= 900 ? 25 : wordCount < 200 ? 10 : 15)
  );

  const techKeywordsList = [
    "javascript", "python", "react", "node", "sql", "java", "typescript",
    "aws", "docker", "git", "html", "css", "api", "machine learning", "data",
  ];
  const foundKeywords = techKeywordsList.filter((k) => lower.includes(k)).length;
  const keywordsScore = clamp((foundKeywords / 6) * 100);

  const bulletLines = text.split("\n").filter((l) => /^[\s•\-*]/.test(l) || /^\d+\./.test(l.trim()));
  const hasConsistentBullets = bulletLines.length >= 3;
  const formattingScore = clamp(
    (hasConsistentBullets ? 50 : 20) +
      (text.includes("\n\n") ? 25 : 10) +
      (wordCount > 100 ? 25 : 0)
  );

  const categories: CategoryScore[] = [
    {
      name: "Contact & Header",
      score: contactScore,
      maxScore: 100,
      feedback: hasEmail
        ? "Contact information detected."
        : "Add a professional email address at the top.",
    },
    {
      name: "Structure",
      score: structureScore,
      maxScore: 100,
      feedback:
        sectionsFound >= 3
          ? "Good section organization."
          : "Include clear sections: Experience, Education, and Skills.",
    },
    {
      name: "Content Quality",
      score: contentScore,
      maxScore: 100,
      feedback:
        metricsCount > 0
          ? "Quantifiable achievements found — great for impact."
          : "Add numbers and metrics (e.g. 'Increased sales by 20%').",
    },
    {
      name: "Keywords",
      score: keywordsScore,
      maxScore: 100,
      feedback:
        foundKeywords >= 3
          ? "Relevant technical keywords present."
          : "Include skills and tools matching your target role.",
    },
    {
      name: "Formatting",
      score: formattingScore,
      maxScore: 100,
      feedback: hasConsistentBullets
        ? "Bullet points help readability."
        : "Use consistent bullet points for experience items.",
    },
  ];

  const overallScore = clamp(
    categories.reduce((s, c) => s + c.score, 0) / categories.length
  );

  let jobMatch: JobMatch | undefined;
  if (jobDescription) {
    const jdLower = jobDescription.toLowerCase();
    const jdKeywords = techKeywordsList.filter((k) => jdLower.includes(k));
    const matched = jdKeywords.filter((k) => lower.includes(k));
    const missing = jdKeywords.filter((k) => !lower.includes(k));
    const matchScore = jdKeywords.length > 0 ? clamp((matched.length / jdKeywords.length) * 100) : 100;

    jobMatch = {
      score: matchScore,
      feedback: missing.length > 0
        ? `Your resume matches ${matched.length}/${jdKeywords.length} key terms from the description. Missing: ${missing.slice(0, 3).join(", ")}.`
        : "Strong keyword alignment with the job description.",
      missingKeywords: missing,
    };
  }

  const suggestions: string[] = [];
  if (!hasEmail) suggestions.push("Add a professional email address in the header.");
  if (!hasPhone) suggestions.push("Include a phone number for recruiters to reach you.");
  if (sectionsFound < 3)
    suggestions.push("Organize your resume with Experience, Education, and Skills sections.");
  if (metricsCount === 0)
    suggestions.push(
      'Quantify achievements — e.g. "Reduced load time by 40%" or "Managed team of 5".'
    );
  if (actionVerbCount < 4)
    suggestions.push(
      "Start bullet points with strong action verbs: Developed, Led, Implemented, Optimized."
    );
  if (foundKeywords < 3)
    suggestions.push("Add role-specific keywords and technologies from the job description.");

  const strengths: string[] = [];
  if (hasEmail && hasPhone) strengths.push("Complete contact information");
  if (sectionsFound >= 3) strengths.push("Well-structured sections");
  if (metricsCount >= 2) strengths.push("Strong use of metrics and numbers");
  if (actionVerbCount >= 5) strengths.push("Action-oriented language");
  if (foundKeywords >= 4) strengths.push("Good keyword coverage for ATS");

  if (strengths.length === 0) strengths.push("Good foundation — follow suggestions to improve.");

  return {
    overallScore,
    summary: `Your resume scores ${overallScore}/100. ${
      overallScore >= 75
        ? "Solid profile — minor tweaks can make it stand out."
        : overallScore >= 55
          ? "Good start — focus on the suggestions below."
          : "Several areas need improvement for a stronger application."
    }`,
    categories,
    suggestions: suggestions.slice(0, 6),
    strengths: strengths.slice(0, 5),
    analyzedWith: "smart",
    wordCount,
    jobMatch,
  };
}

export async function analyzeResumeAI(text: string, jobDescription?: string): Promise<AnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return analyzeResumeSmart(text, jobDescription);
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-1.5-flash",
    generationConfig: { responseMimeType: "application/json" },
  });

  const truncated = text.slice(0, 15000);
  const jdSection = jobDescription 
    ? `Target Job Description:\n${jobDescription.slice(0, 5000)}\n\n` 
    : "";

  const prompt = `You are an expert resume reviewer and career coach.
Analyze the provided resume text (and optional job description) and return a detailed evaluation in JSON format.

Resume Text:
${truncated}

${jdSection}

Return JSON only with this exact structure:
{
  "overallScore": number (0-100),
  "summary": "2-3 sentence professional overview",
  "categories": [
    {"name": "Contact & Header", "score": number, "maxScore": 100, "feedback": string},
    {"name": "Structure", "score": number, "maxScore": 100, "feedback": string},
    {"name": "Content Quality", "score": number, "maxScore": 100, "feedback": string},
    {"name": "Keywords", "score": number, "maxScore": 100, "feedback": string},
    {"name": "Formatting", "score": number, "maxScore": 100, "feedback": string}
  ],
  "suggestions": ["specific improvement tip", ... up to 6],
  "strengths": ["identifiable strength", ... up to 5],
  "jobMatch": {
    "score": number (0-100, only if job description was provided),
    "feedback": "tailored feedback on how the resume fits this specific role",
    "missingKeywords": ["keyword1", "keyword2", ...]
  }
}

Important: If no job description is provided, omit the "jobMatch" field or set it to null. Ensure scores are realistic and feedback is actionable.`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const raw = response.text();
    
    const parsed = JSON.parse(raw);
    const wordCount = text.split(/\s+/).filter(Boolean).length;

    return {
      overallScore: clamp(parsed.overallScore),
      summary: parsed.summary,
      categories: (parsed.categories ?? []).map((c: any) => ({
        ...c,
        score: clamp(c.score),
        maxScore: 100,
      })),
      suggestions: parsed.suggestions ?? [],
      strengths: parsed.strengths ?? [],
      jobMatch: parsed.jobMatch && jobDescription ? {
        score: clamp(parsed.jobMatch.score),
        feedback: parsed.jobMatch.feedback,
        missingKeywords: parsed.jobMatch.missingKeywords ?? [],
      } : undefined,
      analyzedWith: "ai",
      wordCount,
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return analyzeResumeSmart(text, jobDescription);
  }
}
