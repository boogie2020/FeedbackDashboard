/**
 * AI review-analysis service.
 *
 * Input: hotel name, rating, review text, language, source.
 * Output: a validated analysis object (sentiment, topics, departments, urgency,
 * summary, suggested tasks, suggested response).
 *
 * The output is validated with Zod before it is ever persisted or returned, so
 * a malformed model response can't corrupt the dashboard.
 *
 * In this milestone `analyzeReview` produces a deterministic heuristic result so
 * the prototype runs with no API key. When ANTHROPIC_API_KEY is configured, swap
 * the heuristic for a real call to Claude (model: claude-opus-4-8) using the
 * same prompt contract and the same Zod schema — see `callClaude` below.
 *
 * The model must support Thai AND English reviews. Responses are DRAFTS ONLY and
 * must never be auto-posted to Google.
 */
import { z } from "zod";
import { departmentForTopic } from "../topics";
import type { Department, Topic } from "../types";

export const AnalysisSchema = z.object({
  sentiment: z.enum(["positive", "neutral", "negative", "mixed"]),
  sentimentScore: z.number().min(-1).max(1),
  topics: z.array(z.string()).max(8),
  departments: z.array(z.string()).max(8),
  urgency: z.enum(["low", "medium", "high", "critical"]),
  summary: z.string().min(1).max(400),
  suggestedTasks: z.array(z.string()).default([]),
  suggestedResponse: z.string().optional(),
});

export type AnalysisOutput = z.infer<typeof AnalysisSchema>;

export interface AnalyzeInput {
  hotelName: string;
  rating: number;
  text: string;
  language?: string;
  source?: string;
}

const TOPIC_KEYWORDS: Partial<Record<Topic, RegExp>> = {
  cleanliness: /clean|spotless|dirty|สะอาด|干净/i,
  staff_friendliness: /staff|friendly|service|พนักงาน|บริการ|工作人员/i,
  check_in_checkout: /check.?in|check.?out|reception|เช็คอิน|前台/i,
  breakfast: /breakfast|อาหารเช้า|早餐/i,
  restaurant_food: /food|restaurant|kitchen|khao soi|อาหาร|餐/i,
  location: /location|central|walk|ทำเล|位置/i,
  room_comfort: /bed|comfortable|room|เตียง|ห้อง|房间/i,
  bathroom: /bathroom|shower|toilet|ห้องน้ำ/i,
  noise: /noise|noisy|loud|quiet|เสียง|吵/i,
  wifi: /wifi|wi-fi|internet|อินเทอร์เน็ต|网/i,
  air_conditioning: /air.?con|a\/c|aircon|cooling|แอร์|空调/i,
  parking: /parking|car park|จอดรถ|停车/i,
  value_for_money: /value|price|cheap|expensive|ราคา|คุ้ม|价格/i,
  family_friendliness: /family|kids|children|ครอบครัว|家庭/i,
};

function detectTopics(text: string): Topic[] {
  const found = (Object.keys(TOPIC_KEYWORDS) as Topic[]).filter((t) =>
    TOPIC_KEYWORDS[t]!.test(text),
  );
  return found.length ? found.slice(0, 5) : ["other"];
}

function ratingToSentiment(rating: number): AnalysisOutput["sentiment"] {
  if (rating >= 4) return "positive";
  if (rating === 3) return "mixed";
  return "negative";
}

/**
 * Heuristic analysis used while no LLM key is configured. Exported (sync) so
 * the one-off scraped-review ingestion can enrich raw reviews at module load.
 */
export function heuristicAnalyze(input: AnalyzeInput): AnalysisOutput {
  const topics = detectTopics(input.text);
  const departments = Array.from(
    new Set(topics.map((t) => departmentForTopic(t))),
  ) as Department[];
  const sentiment = ratingToSentiment(input.rating);
  const sentimentScore = Number(((input.rating - 3) / 2).toFixed(2));
  const urgency =
    input.rating <= 1 ? "critical" : input.rating === 2 ? "high" : input.rating === 3 ? "medium" : "low";

  const positive = sentiment === "positive";
  const suggestedResponse = positive
    ? `Thank you for the kind words about ${input.hotelName}! We're so glad you enjoyed your stay and hope to welcome you back soon.`
    : `Thank you for your honest feedback about your stay at ${input.hotelName}. We're sorry it fell short and are looking into the issues you raised so we can do better.`;

  return {
    sentiment,
    sentimentScore,
    topics,
    departments,
    urgency,
    summary: `${input.rating}★ review mentioning ${topics.join(", ")}.`,
    suggestedTasks: positive ? [] : [`Investigate ${topics[0]} concern at ${input.hotelName}.`],
    suggestedResponse,
  };
}

/**
 * Placeholder for the real Claude call. When ANTHROPIC_API_KEY is set, send the
 * review to claude-opus-4-8 with a JSON-only system prompt, then parse + validate
 * with AnalysisSchema. Kept unused here so the prototype has zero network deps.
 */
// async function callClaude(input: AnalyzeInput): Promise<unknown> { /* ... */ }

export async function analyzeReview(input: AnalyzeInput): Promise<AnalysisOutput> {
  const raw = heuristicAnalyze(input);
  // Always validate before returning — guards against malformed LLM output.
  return AnalysisSchema.parse(raw);
}
