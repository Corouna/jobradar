import Anthropic from "@anthropic-ai/sdk";
import type { RawJobResult, ScoreResult } from "./types";
import { resumes } from "./resumes";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

const SCORE_SYSTEM_PROMPT = `You are a resume-job matching expert. Given a job description summary
and three resume profiles, score the match and recommend which resume to use.

Return JSON in this exact format:
{
  "score": 4.2,
  "recommended_resume": "v3_global",
  "recommendation": "apply",
  "match_reason": "Strong match. The role requires Next.js performance expertise which aligns perfectly with the 70-90% Lighthouse improvement work at PETRONAS. Use the performance-focused resume."
}

Score is 0.0 to 5.0. Recommendation is "apply" if score >= 3.5, otherwise "skip".
Return ONLY valid JSON.`;

function buildScoringPrompt(job: RawJobResult): string {
  const resumeDescriptions = Object.entries(resumes)
    .map(
      ([key, r]) =>
        `Resume ${key} — "${r.label}":
Summary: ${r.summary}
Strengths: ${r.strengths.join(", ")}
Best for: ${r.bestFor.join(", ")}`
    )
    .join("\n\n");

  return `Job Title: ${job.title}
Company: ${job.company}
Location: ${job.location}
Description: ${job.description_summary}

---

${resumeDescriptions}

---

Score this job match and return which resume to use.`;
}

async function withRetry<T>(
  fn: () => Promise<T>,
  retries = 3,
  delayMs = 5000
): Promise<T> {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const is429 =
        err instanceof Anthropic.RateLimitError ||
        (err instanceof Anthropic.APIError && err.status === 429);

      if (is429 && attempt < retries) {
        const wait = delayMs * attempt;
        console.warn(`Rate limited. Retrying in ${wait / 1000}s (attempt ${attempt}/${retries})`);
        await new Promise((resolve) => setTimeout(resolve, wait));
        continue;
      }
      throw err;
    }
  }
  throw new Error("Unreachable");
}

export async function scoreJob(job: RawJobResult): Promise<ScoreResult> {
  return withRetry(async () => {
    const response = await client.messages.create({
      model: "claude-haiku-4-5-20251001", // Haiku: cheaper, faster, own rate limit pool
      max_tokens: 512,
      system: SCORE_SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildScoringPrompt(job) }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (textBlock?.type !== "text") {
      throw new Error("No text response from scorer");
    }

    const cleaned = textBlock.text
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/```\s*$/, "");

    const parsed = JSON.parse(cleaned) as ScoreResult;
    parsed.score = Math.min(5, Math.max(0, Number(parsed.score)));

    return parsed;
  });
}
