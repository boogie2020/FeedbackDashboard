import type { Department, Topic } from "./types";

/** Human-readable labels for each topic in the taxonomy. */
export const TOPIC_LABELS: Record<Topic, string> = {
  cleanliness: "Cleanliness",
  staff_friendliness: "Staff friendliness",
  check_in_checkout: "Check-in / Check-out",
  breakfast: "Breakfast",
  restaurant_food: "Restaurant food",
  location: "Location",
  room_comfort: "Room comfort",
  bathroom: "Bathroom",
  noise: "Noise",
  wifi: "WiFi",
  air_conditioning: "Air conditioning",
  parking: "Parking",
  value_for_money: "Value for money",
  design_atmosphere: "Design / atmosphere",
  family_friendliness: "Family friendliness",
  maintenance: "Maintenance",
  booking_experience: "Booking experience",
  other: "Other",
};

/** Default department that owns each topic — see docs/project_context.md §7. */
export const TOPIC_DEPARTMENT: Record<Topic, Department> = {
  cleanliness: "Housekeeping",
  staff_friendliness: "General Manager",
  check_in_checkout: "Front Office",
  breakfast: "Food & Beverage",
  restaurant_food: "Food & Beverage",
  location: "Operations",
  room_comfort: "Housekeeping",
  bathroom: "Housekeeping",
  noise: "Operations",
  wifi: "Maintenance",
  air_conditioning: "Maintenance",
  parking: "Operations",
  value_for_money: "General Manager",
  design_atmosphere: "Operations",
  family_friendliness: "Guest Service",
  maintenance: "Maintenance",
  booking_experience: "Front Office",
  other: "Guest Service",
};

export const ALL_DEPARTMENTS: Department[] = [
  "General Manager",
  "Front Office",
  "Housekeeping",
  "Food & Beverage",
  "Maintenance",
  "Operations",
  "Guest Service",
];

export function topicLabel(topic: Topic): string {
  return TOPIC_LABELS[topic] ?? topic;
}

export function departmentForTopic(topic: Topic): Department {
  return TOPIC_DEPARTMENT[topic] ?? "Guest Service";
}
