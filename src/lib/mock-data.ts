/**
 * Barrel for the mock-data layer. The dashboard imports everything it needs
 * from here so that swapping mock data for the Prisma-backed API later only
 * touches this module's call sites.
 */
export { HOTELS, HOTEL_BY_ID, hotelName, REVIEW_SOURCES, SOURCE_BY_ID, sourceName } from "./hotels";
export { REVIEWS } from "./reviews";
export { IMPROVEMENT_TASKS } from "./tasks";
export { TOPIC_LABELS, TOPIC_DEPARTMENT, ALL_DEPARTMENTS, topicLabel, departmentForTopic } from "./topics";
export * from "./analytics";
