/**
 * Improvement tasks, derived from the review corpus.
 *
 * These used to be hand-written seeds citing mock review IDs. That could not
 * survive the move to a real-only corpus: the tasks would have rendered as
 * authoritative recommendations with no evidence behind them. Everything here is
 * now computed from actual negative/mixed reviews, so a task exists only when
 * real guests complained about that topic at that property.
 *
 * Consequence worth knowing: if every collected review is positive, this list is
 * legitimately empty. That is a statement about the corpus, not a bug.
 */
import { computePriorityScore, priorityLabel } from "./analytics";
import { REVIEWS } from "./reviews";
import { departmentForTopic, topicLabel } from "./topics";
import { hotelName } from "./hotels";
import type { HotelId, ImprovementTask, Review, Topic } from "./types";

/** Minimum negative/mixed mentions before a cluster becomes a task. */
const MIN_MENTIONS = 1;

/**
 * Per-topic phrasing for a generated task. Templates rather than free text: the
 * wording is a prompt for the operator, while the evidence quotes carry the
 * actual guest voice. Mirrors how `heuristicAnalyze` templates its responses.
 */
interface Playbook {
  title: string;
  action: string;
  impact: string;
}

const PLAYBOOKS: Record<Topic, Playbook> = {
  cleanliness: {
    title: "Address cleanliness complaints",
    action: "Re-audit the housekeeping checklist and spot-check rooms after turnover.",
    impact: "Cleanliness is a top driver of rating; fixing it lifts scores broadly.",
  },
  staff_friendliness: {
    title: "Review guest-facing service standards",
    action: "Run a service refresher with the team and review the flagged interactions.",
    impact: "Service tone strongly shapes review sentiment and repeat stays.",
  },
  check_in_checkout: {
    title: "Reduce check-in / check-out friction",
    action: "Staff the arrival peak more heavily and pre-register known bookings.",
    impact: "Removes a first-impression pain point that colours the whole stay.",
  },
  breakfast: {
    title: "Improve breakfast offering",
    action: "Review variety, portion sizes, and service speed at peak breakfast times.",
    impact: "Breakfast is a frequent review topic and a low-cost satisfaction win.",
  },
  restaurant_food: {
    title: "Address restaurant food and service issues",
    action: "Review the flagged dishes and service timings with the kitchen team.",
    impact: "Food quality drives both review scores and repeat covers.",
  },
  location: {
    title: "Set clearer expectations about location",
    action: "Make access, transport, and surroundings explicit in listing content.",
    impact: "Prevents avoidable disappointment from mismatched expectations.",
  },
  room_comfort: {
    title: "Improve room comfort",
    action: "Inspect bedding, space, and furnishing in the rooms guests flagged.",
    impact: "Comfort issues generate detailed, high-visibility negative reviews.",
  },
  bathroom: {
    title: "Address bathroom issues",
    action: "Check water pressure, drainage, and fittings in the flagged rooms.",
    impact: "Bathroom faults are a common cause of low ratings.",
  },
  noise: {
    title: "Reduce noise disturbance",
    action: "Identify the noise source, add soundproofing, and flag quiet rooms at booking.",
    impact: "Sleep quality strongly influences overall rating.",
  },
  wifi: {
    title: "Improve WiFi reliability",
    action: "Test coverage per floor and upgrade access points or uplink as needed.",
    impact: "Connectivity is critical for remote-working guests.",
  },
  air_conditioning: {
    title: "Fix air-conditioning performance",
    action: "Service the affected units and check insulation on sun-facing rooms.",
    impact: "Cooling failures in hot season produce sharp rating drops.",
  },
  parking: {
    title: "Improve parking availability",
    action: "Arrange overflow parking nearby and set expectations at booking.",
    impact: "Removes recurring friction for guests arriving by car.",
  },
  value_for_money: {
    title: "Review value-for-money perception",
    action: "Compare rate and inclusions against local competitors for this segment.",
    impact: "Perceived value underpins rating even when facilities are good.",
  },
  design_atmosphere: {
    title: "Review design and atmosphere feedback",
    action: "Review the flagged spaces against how they are presented in listings.",
    impact: "Atmosphere is a key differentiator for this portfolio.",
  },
  family_friendliness: {
    title: "Improve family-friendliness",
    action: "Review family amenities and how suitability is communicated at booking.",
    impact: "Reduces mismatch between family expectations and the property.",
  },
  maintenance: {
    title: "Clear outstanding maintenance issues",
    action: "Log the reported faults and schedule repairs on the flagged rooms.",
    impact: "Unresolved faults compound into repeated complaints.",
  },
  booking_experience: {
    title: "Tighten the booking process",
    action: "Review allocation and confirmation handling for the flagged bookings.",
    impact: "Booking errors cause downgrades and compensation costs.",
  },
  other: {
    title: "Review guest-reported issue",
    action: "Review the supporting feedback and assign an owner.",
    impact: "Prevents an uncategorised issue from going unaddressed.",
  },
};

/** Shorten a quote for display, preferring the English rendering. */
function quote(review: Review): string {
  const text = review.language === "en" ? review.text : review.translatedText ?? review.text;
  return text.length > 160 ? `${text.slice(0, 157)}…` : text;
}

/** Group negative/mixed reviews into (property, topic) clusters. */
function clusters(
  source: Review[],
): Map<string, { hotelId: HotelId; topic: Topic; reviews: Review[] }> {
  const grouped = new Map<string, { hotelId: HotelId; topic: Topic; reviews: Review[] }>();
  for (const review of source) {
    const { sentiment, topics } = review.analysis;
    if (sentiment !== "negative" && sentiment !== "mixed") continue;
    for (const topic of topics) {
      const key = `${review.hotelId}|${topic}`;
      const entry = grouped.get(key) ?? { hotelId: review.hotelId, topic, reviews: [] };
      entry.reviews.push(review);
      grouped.set(key, entry);
    }
  }
  return grouped;
}

/** Exported for testing: derive tasks from an arbitrary review set. */
export function deriveTasks(source: Review[]): ImprovementTask[] {
  return [...clusters(source).values()]
    .filter((c) => c.reviews.length >= MIN_MENTIONS)
    .map(({ hotelId, topic, reviews }) => {
      const playbook = PLAYBOOKS[topic];
      const priorityScore = computePriorityScore(reviews);
      // Newest first, so the example quotes shown are the most current complaints.
      const evidence = [...reviews].sort(
        (a, b) => +new Date(b.reviewDate) - +new Date(a.reviewDate),
      );
      return {
        id: `${hotelId}-${topic}`,
        hotelId,
        title: playbook.title,
        // Topic labels keep their own casing ("WiFi", "Check-in / Check-out"),
        // so the sentence is built around the label rather than lowercasing it.
        description:
          `${evidence.length} guest ${evidence.length === 1 ? "review" : "reviews"} at ` +
          `${hotelName(hotelId)} flagged ${topicLabel(topic)}.`,
        department: departmentForTopic(topic),
        topic,
        priority: priorityLabel(priorityScore),
        priorityScore,
        negativeMentions: evidence.length,
        evidenceReviewIds: evidence.map((r) => r.id),
        exampleQuotes: evidence.slice(0, 3).map(quote),
        suggestedAction: playbook.action,
        expectedImpact: playbook.impact,
        status: "new",
      } satisfies ImprovementTask;
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);
}

export const IMPROVEMENT_TASKS: ImprovementTask[] = deriveTasks(REVIEWS);
