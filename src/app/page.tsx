"use client";

import { useCallback, useState } from "react";
import { Header } from "@/components/Header";
import { ResultsPanel } from "@/components/ResultsPanel";
import { UploadZone } from "@/components/UploadZone";
import type { AnalysisResult } from "@/lib/types";

const SAMPLE_RESUME = `FAIZA FAISAL
AI Engineer | Agentic AI & Multi-Agent Systems Specialist | Full Stack Developer
Karachi, Pakistan | +92 335 2276668 | faizafaysalgenda@gmail.com
LinkedIn Profile | GitHub Portfolio
Innovative AI Engineer specializing in Agentic AI and Multi-Agent Systems. Expert in building autonomous
workflows, intelligent task routing, and scalable web applications using Next.js and FastAPI. Focused on high
impact AI automation and production-ready systems. 

TECHNICAL SKILLS
Agentic AI: Multi-Agent Systems, RAG, Prompt Engineering, OpenAI/Claude SDKs, MCP Servers, Tool Calling
Frontend: React.js, Next.js, TypeScript, Tailwind CSS, ShadCN UI, Responsive Web Design
Backend: FastAPI (Python), REST APIs, Microservices, JWT/OAuth, Kafka, SQL/NoSQL Databases
DevOps & Tools: Docker, Kubernetes, Firebase, Git/GitHub, CI/CD, API Documentation (Docusaurus)

FEATURED PROJECTS
Agentic AI Multi-Agent System (MAS)
- Designed autonomous architecture with "AI Employees" for complex business automation.
- Implemented intelligent task routing that dynamically assigns agents based on user intent.
- Developed real-time interaction modules using streaming and tool-calling capabilities.

RAG-Powered Chatbot Platform
- Built a full-stack conversational platform using Retrieval-Augmented Generation for context awareness.
- Optimized data retrieval pipelines with FastAPI and integrated advanced LLM orchestration.

PROFESSIONAL EXPERIENCE
AI & Web Developer (Independent / Freelance)
- Architected and deployed high-performance AI web apps and autonomous workflow agents.
- Consulted on business automation using Agentic AI to replace repetitive manual tasks.
- Developed custom MCP servers to bridge LLMs with proprietary data and external APIs.

EDUCATION
Governor Sindh Initiative for AI & Computing (GIAIC)
Specialization in AI Engineering, Agentic AI, and Full Stack Development (2024 – Present)

CORE COMPETENCIES
- AI Architecture: Designing robust multi-agent systems and scalable cloud-native apps.
- Problem Solving: Expertise in system design and microservices orchestration.
- Agile: Fast-paced development with clean, documented code.
- Languages: English (Professional), Urdu (Native).`;

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isSample, setIsSample] = useState(false);
  const [jobDescription, setJobDescription] = useState("");
  const [showJD, setShowJD] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const analyze = useCallback(async () => {
    if (!file && !isSample) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      if (isSample) {
        formData.append("text", SAMPLE_RESUME);
      } else if (file) {
        formData.append("file", file);
      }

      if (jobDescription.trim()) {
        formData.append("jobDescription", jobDescription.trim());
      }

      const res = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Analysis failed");
      setResult(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [file, isSample, jobDescription]);

  const downloadReport = useCallback(() => {
    if (!result) return;
    const report = {
      fileName: isSample ? "sample-resume.pdf" : (file?.name ?? "resume.pdf"),
      analyzedAt: new Date().toISOString(),
      ...result,
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `resume-analysis-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [result, file, isSample]);

  const reset = useCallback(() => {
    setFile(null);
    setIsSample(false);
    setJobDescription("");
    setResult(null);
    setError(null);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-grid">
      <div className="orb orb-1" />
      <div className="orb orb-2" />

      <Header />

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-16">
        {!result ? (
          <>
            <section className="mb-12 text-center">
              <span className="mb-4 inline-block rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-indigo-300">
                AI-Integrated Web App
              </span>
              <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
                Get instant feedback on your{" "}
                <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
                  resume
                </span>
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-zinc-400">
                Upload a PDF resume. We extract the text, analyze it with AI, and
                return a score plus actionable suggestions to land your dream internship.
              </p>
            </section>

            <section className="mx-auto max-w-xl space-y-6">
              {isSample ? (
                <div className="relative rounded-2xl border-2 border-indigo-500/50 bg-indigo-500/5 p-6 shadow-lg shadow-indigo-500/10 animate-fade-in">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="flex items-center gap-2 text-sm font-semibold text-indigo-300">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      Sample Resume Selected
                    </span>
                    <button
                      onClick={() => setIsSample(false)}
                      className="text-xs text-zinc-500 hover:text-white underline"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="max-h-32 overflow-hidden text-xs text-zinc-400 line-clamp-4">
                    {SAMPLE_RESUME}
                  </div>
                </div>
              ) : (
                <>
                  <UploadZone
                    onFileSelect={(f) => {
                      setFile(f);
                      setIsSample(false);
                    }}
                    disabled={loading}
                    fileName={file?.name ?? null}
                  />
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => {
                        setIsSample(true);
                        setFile(null);
                      }}
                      className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition"
                    >
                      Try with a Sample Resume instead
                    </button>
                  </div>
                </>
              )}

              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <button
                  type="button"
                  onClick={() => setShowJD(!showJD)}
                  className="flex w-full items-center justify-between text-sm font-medium text-zinc-400 transition hover:text-white"
                >
                  <span className="flex items-center gap-2">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    Target Job Description (Optional)
                  </span>
                  <svg
                    className={`h-5 w-5 transition-transform ${showJD ? "rotate-180" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {showJD && (
                  <textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the job description here to see how well your resume matches..."
                    className="mt-3 h-32 w-full rounded-lg border border-white/10 bg-black/20 p-3 text-sm text-white placeholder-zinc-600 focus:border-indigo-500/50 focus:outline-none focus:ring-1 focus:ring-indigo-500/50"
                  />
                )}
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={analyze}
                disabled={(!file && !isSample) || loading}
                className="w-full rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 py-4 font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg
                      className="h-5 w-5 animate-spin"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                      />
                    </svg>
                    Analyzing your resume…
                  </span>
                ) : (
                  "Analyze Resume"
                )}
              </button>
            </section>

            <section className="mx-auto mt-16 grid max-w-3xl gap-4 sm:grid-cols-3">
              {[
                { title: "PDF Upload", desc: "Drag & drop or browse" },
                { title: "Text Extract", desc: "Parse PDF content" },
                { title: "AI Insights", desc: "Score + suggestions" },
              ].map((item) => (
                <div
                  key={item.title}
                  className="rounded-xl border border-white/5 bg-white/[0.02] p-5 text-center"
                >
                  <p className="font-medium text-white">{item.title}</p>
                  <p className="mt-1 text-xs text-zinc-500">{item.desc}</p>
                </div>
              ))}
            </section>
          </>
        ) : (
          <ResultsPanel
            result={result}
            fileName={isSample ? "sample-resume.pdf" : (file?.name ?? "resume.pdf")}
            onDownload={downloadReport}
            onReset={reset}
          />
        )}
      </main>

      <footer className="relative z-10 border-t border-white/5 py-6 text-center text-xs text-zinc-600">
        AI Resume Analyzer · Internship Project · {new Date().getFullYear()}
      </footer>
    </div>
  );
}
