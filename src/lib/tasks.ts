import { computePriorityScore, priorityLabel } from "./analytics";
import { REVIEWS } from "./reviews";
import type { Department, HotelId, ImprovementTask, Review, TaskStatus, Topic } from "./types";

const reviewById = new Map<string, Review>(REVIEWS.map((r) => [r.id, r]));

interface TaskSeed {
  id: string;
  hotelId: HotelId;
  title: string;
  description: string;
  department: Department;
  topic: Topic;
  evidenceReviewIds: string[];
  suggestedAction: string;
  expectedImpact: string;
  status: TaskStatus;
  ownerName?: string;
  dueDate?: string;
}

/** Pull up to `n` short example quotes from the evidence reviews. */
function quotesFor(ids: string[], n = 3): string[] {
  return ids
    .map((id) => reviewById.get(id))
    .filter((r): r is Review => Boolean(r))
    .map((r) => (r.language === "en" ? r.text : r.translatedText ?? r.text))
    .map((t) => (t.length > 160 ? `${t.slice(0, 157)}…` : t))
    .slice(0, n);
}

/** Count of corpus reviews for this hotel+topic that read negative or mixed. */
function negativeMentions(hotelId: HotelId, topic: Topic): number {
  return REVIEWS.filter(
    (r) =>
      r.hotelId === hotelId &&
      r.analysis.topics.includes(topic) &&
      (r.analysis.sentiment === "negative" || r.analysis.sentiment === "mixed"),
  ).length;
}

const SEEDS: TaskSeed[] = [
  {
    id: "t1",
    hotelId: "gord-chiangmai",
    title: "Reduce check-in waiting time",
    description:
      "Multiple guests report long afternoon check-in waits, especially when tour groups arrive. The front desk is understaffed at peak arrival hours.",
    department: "Front Office",
    topic: "check_in_checkout",
    evidenceReviewIds: ["r003", "r044", "r002"],
    suggestedAction:
      "Add a second front-desk agent for the 14:00–17:00 arrival peak and pre-register known group bookings.",
    expectedImpact:
      "Cut average check-in time from ~40 min to under 10 min and lift first-impression ratings.",
    status: "new",
    ownerName: "Front Office Manager",
    dueDate: "2026-06-20",
  },
  {
    id: "t2",
    hotelId: "minime-hub",
    title: "Improve WiFi stability",
    description:
      "WiFi is the single biggest complaint at Minime Hub. Remote workers report frequent disconnects, making the property unusable for its core nomad audience.",
    department: "Maintenance",
    topic: "wifi",
    evidenceReviewIds: ["r026", "r020", "r021", "r022", "r043"],
    suggestedAction:
      "Upgrade the router/AP hardware, add a second uplink, and place mesh nodes on each floor.",
    expectedImpact:
      "Stop the steady stream of 1–2★ WiFi reviews; protect repeat nomad bookings.",
    status: "in_review",
    ownerName: "Maintenance Lead",
    dueDate: "2026-06-18",
  },
  {
    id: "t3",
    hotelId: "minime-hub",
    title: "Reduce street & bar noise on weekends",
    description:
      "Weekend noise from the street and the neighbouring bar keeps guests awake. Thin walls amplify the problem.",
    department: "Operations",
    topic: "noise",
    evidenceReviewIds: ["r020", "r027", "r024", "r021"],
    suggestedAction:
      "Add earplugs to street-facing rooms, fit secondary glazing, and flag quiet vs lively rooms at booking.",
    expectedImpact:
      "Reduce noise complaints and improve sleep-quality scores for weekend stays.",
    status: "planned",
    ownerName: "Operations Manager",
    dueDate: "2026-07-05",
  },
  {
    id: "t4",
    hotelId: "minime-home",
    title: "Reduce street-facing room noise",
    description:
      "Street-facing rooms are noisier than guests expect, particularly early-morning deliveries. Some guests could not be moved.",
    department: "Operations",
    topic: "noise",
    evidenceReviewIds: ["r036", "r033"],
    suggestedAction:
      "Mark street-facing rooms in the PMS, add soundproofing, and set expectations at booking.",
    expectedImpact: "Fewer noise-driven low ratings and fewer mid-stay room-change requests.",
    status: "new",
    ownerName: "Operations Manager",
    dueDate: "2026-06-28",
  },
  {
    id: "t5",
    hotelId: "gord-chiangmai",
    title: "Add breakfast variety and speed",
    description:
      "Guests love the food but want more breakfast choice, and service slows on busy mornings.",
    department: "Food & Beverage",
    topic: "breakfast",
    evidenceReviewIds: ["r004", "r010", "r041"],
    suggestedAction:
      "Rotate a daily special, add a self-serve station for peak times, and pre-plate fruit.",
    expectedImpact: "Smoother breakfast service and higher F&B satisfaction.",
    status: "in_progress",
    ownerName: "F&B Manager",
    dueDate: "2026-06-25",
  },
  {
    id: "t6",
    hotelId: "glyn-chiangmai",
    title: "Improve parking availability",
    description:
      "Parking is limited and tight, forcing guests with cars to park far from the hotel, especially on busy weekends.",
    department: "Operations",
    topic: "parking",
    evidenceReviewIds: ["r012", "r019"],
    suggestedAction:
      "Partner with a nearby lot for overflow and offer a valet drop for weekend arrivals.",
    expectedImpact: "Remove a recurring friction point for guests arriving by car.",
    status: "planned",
    ownerName: "Operations Manager",
    dueDate: "2026-07-10",
  },
  {
    id: "t7",
    hotelId: "glyn-chiangmai",
    title: "Fix afternoon AC cooling",
    description:
      "Air conditioning struggles to cool rooms during hot afternoons; a maintenance visit only partly helped.",
    department: "Maintenance",
    topic: "air_conditioning",
    evidenceReviewIds: ["r017"],
    suggestedAction:
      "Service and re-gas affected units, check insulation, and consider higher-BTU units for sun-facing rooms.",
    expectedImpact: "Improved room comfort scores in the hot season.",
    status: "in_review",
    ownerName: "Maintenance Lead",
    dueDate: "2026-07-01",
  },
  {
    id: "t9",
    hotelId: "gord-kitchen",
    title: "Speed up weekend brunch service",
    description:
      "Guests love the garden brunch but service slows badly at weekend peaks — long waits for mains and missed dishes.",
    department: "Food & Beverage",
    topic: "restaurant_food",
    evidenceReviewIds: ["r046"],
    suggestedAction:
      "Add a weekend floor runner, introduce kitchen ticket timers, and cap simultaneous large-party seatings.",
    expectedImpact: "Shorter waits at peak times and fewer missed dishes.",
    status: "new",
    ownerName: "Restaurant Manager",
    dueDate: "2026-06-27",
  },
  {
    id: "t8",
    hotelId: "minime-home",
    title: "Tighten room-type allocation at booking",
    description:
      "A guest who booked early still didn't get their preferred room type and had to be downgraded.",
    department: "Front Office",
    topic: "booking_experience",
    evidenceReviewIds: ["r031"],
    suggestedAction:
      "Lock allocated room types for confirmed bookings and review the overbooking buffer.",
    expectedImpact: "Fewer downgrade incidents and compensation give-aways.",
    status: "completed",
    ownerName: "Front Office Manager",
    dueDate: "2026-06-05",
  },
];

export const IMPROVEMENT_TASKS: ImprovementTask[] = SEEDS.map((seed) => {
  const evidence = seed.evidenceReviewIds
    .map((id) => reviewById.get(id))
    .filter((r): r is Review => Boolean(r));
  const priorityScore = computePriorityScore(evidence);
  return {
    ...seed,
    priorityScore,
    priority: priorityLabel(priorityScore),
    negativeMentions: negativeMentions(seed.hotelId, seed.topic),
    exampleQuotes: quotesFor(seed.evidenceReviewIds),
  } satisfies ImprovementTask;
}).sort((a, b) => b.priorityScore - a.priorityScore);
