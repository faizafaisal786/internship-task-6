import { NextRequest, NextResponse } from "next/server";
import { analyzeResumeAI } from "@/lib/analyzer";
import { extractTextFromPdf } from "@/lib/pdf";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const textInput = formData.get("text") as string | undefined;
    const jobDescription = formData.get("jobDescription") as string | undefined;

    let text = "";

    if (textInput) {
      text = textInput;
    } else if (file && file instanceof File) {
      if (file.type !== "application/pdf") {
        return NextResponse.json(
          { error: "Only PDF files are supported." },
          { status: 400 }
        );
      }

      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: "File size must be under 5 MB." },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      text = await extractTextFromPdf(buffer);
    } else {
      return NextResponse.json(
        { error: "Please upload a PDF resume or provide resume text." },
        { status: 400 }
      );
    }

    const result = await analyzeResumeAI(text, jobDescription);
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Analysis failed. Please try again.";
    console.error("[analyze]", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
