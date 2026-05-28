import pdf from "pdf-parse";

export async function extractTextFromPdf(buffer: Buffer): Promise<string> {
  const data = await pdf(buffer);
  const text = data.text
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!text || text.length < 50) {
    throw new Error(
      "Could not extract enough text from the PDF. Try a text-based PDF (not a scanned image)."
    );
  }

  return text;
}
