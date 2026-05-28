# 🚀 ResumeAI: Intelligent Resume Analyzer

**ResumeAI** is a professional, high-performance web application designed to help job seekers optimize their resumes for modern ATS (Applicant Tracking Systems). Powered by **Google Gemini 1.5 Flash**, it provides instant, actionable feedback to help you land your dream role.

![Gemini AI](https://img.shields.io/badge/AI-Gemini%201.5%20Flash-blueviolet?style=for-the-badge&logo=googlegemini)
![Next.js](https://img.shields.io/badge/Frontend-Next.js%2014-black?style=for-the-badge&logo=next.js)
![Tailwind CSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC?style=for-the-badge&logo=tailwind-css)

---

## ✨ Core Features

### 🔍 AI-Powered Analysis
Get an instant quality score (0-100) based on content, formatting, and impact. The AI evaluates your professional narrative like a senior recruiter.

### 🎯 Job Description Matching (New!)
Don't just apply—specialize. Paste a target Job Description, and ResumeAI will calculate your **Role Compatibility Score**, highlighting missing keywords and skills required for that specific position.

### 📄 Precise PDF Extraction
Built-in server-side parsing accurately extracts text from resume PDFs while maintaining structural context for the AI.

### 💡 Actionable Insights
*   **Strengths:** Identify what you're already doing right.
*   **Suggestions:** Clear, prioritized tips to improve your bullet points and metrics.
*   **Category Breakdown:** View specific scores for Contact info, Structure, Content, Keywords, and Formatting.

### 🛠️ Smart Fallback Mode
No API key? No problem. Our built-in **Smart Analyzer** uses heuristic matching to provide basic scores and keyword analysis even when offline.

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | [Next.js 14](https://nextjs.org/) (App Router) |
| **Language** | [TypeScript](https://www.typescriptlang.org/) |
| **AI Engine** | [Google Gemini 1.5 Flash](https://aistudio.google.com/) |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) + Glassmorphism |
| **PDF Engine** | `pdf-parse` |

---

## 🚀 Getting Started

### 1. Clone & Install
```bash
# Clone the repository
git clone <your-repo-url>

# Install dependencies
npm install
```

### 2. Configure Environment
Create a `.env.local` file in the root directory:
```env
GEMINI_API_KEY=your_actual_api_key_here
```

### 3. Launch Development Server
```bash
npm run dev
```
Visit [http://localhost:3000](http://localhost:3000) to see it in action!

---

## 📁 Project Architecture

```text
src/
├── app/
│   ├── api/analyze/   # Server-side API for PDF processing & AI logic
│   ├── page.tsx       # Modern, responsive landing page
│   └── layout.tsx     # Global styling & Inter font integration
├── components/        # Reusable UI (ScoreRing, ResultsPanel, etc.)
├── lib/
│   ├── analyzer.ts    # Gemini & Smart fallback logic
│   ├── pdf.ts         # PDF text extraction engine
│   └── types.ts       # Centralized TypeScript interfaces
```

---

## 💎 Design Philosophy
The UI follows a **modern dark-mode aesthetic** with:
- **Glassmorphism:** Subtle blur effects and semi-transparent layers.
- **Dynamic Orbs:** Animated background gradients for a high-tech feel.
- **Micro-interactions:** Smooth transitions and loading states for a premium UX.

---

## 📈 Success Criteria
- [x] High-accuracy PDF text extraction.
- [x] Context-aware AI feedback using Gemini 1.5.
- [x] Real-time Job Description matching.
- [x] Responsive design (Desktop, Tablet, Mobile).

---

*Developed as a high-impact internship project.*
*Last updated: May 2026*
