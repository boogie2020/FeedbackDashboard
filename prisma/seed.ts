/**
 * Seed script — loads the 4 hotels, their review sources, the mock review
 * corpus (with analyses), and the derived improvement tasks into Postgres.
 *
 * Run with:  npx prisma db seed
 * (configured via the "prisma.seed" field in package.json)
 *
 * The data is imported straight from the app's mock-data layer so the seeded
 * database matches what the prototype UI already shows.
 */
import { PrismaClient } from "@prisma/client";
import { HOTELS, REVIEW_SOURCES } from "../src/lib/hotels";
import { REVIEWS } from "../src/lib/reviews";
import { IMPROVEMENT_TASKS } from "../src/lib/tasks";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding hotels…");
  for (const h of HOTELS) {
    await prisma.hotel.upsert({
      where: { id: h.id },
      update: {},
      create: {
        id: h.id,
        name: h.name,
        entityType: h.entityType,
        brandGroup: h.brandGroup,
        location: h.location,
        active: h.active,
      },
    });
  }

  console.log("Seeding review sources…");
  for (const s of REVIEW_SOURCES) {
    await prisma.reviewSource.upsert({
      where: { id: s.id },
      update: {},
      create: {
        id: s.id,
        hotelId: s.hotelId,
        name: s.name,
        sourceType: s.sourceType,
        url: s.url,
        enabled: s.enabled,
        lastScrapedAt: s.lastScrapedAt ? new Date(s.lastScrapedAt) : null,
        scrapeStatus: s.scrapeStatus ?? "idle",
        scrapeError: s.scrapeError,
      },
    });
  }

  console.log("Seeding reviews + analyses…");
  for (const r of REVIEWS) {
    await prisma.review.upsert({
      where: { id: r.id },
      update: {},
      create: {
        id: r.id,
        externalId: r.externalId ?? r.id,
        hotelId: r.hotelId,
        sourceId: r.sourceId,
        reviewerName: r.reviewerName,
        rating: r.rating,
        language: r.language,
        text: r.text,
        translatedText: r.translatedText,
        reviewDate: r.reviewDate ? new Date(r.reviewDate) : null,
        scrapedAt: new Date(r.scrapedAt),
        managerResponse: r.managerResponse,
        sourceUrl: r.sourceUrl,
        hasImage: Boolean(r.hasImage),
        analysis: {
          create: {
            sentiment: r.analysis.sentiment,
            sentimentScore: r.analysis.sentimentScore,
            topics: r.analysis.topics,
            departments: r.analysis.departments,
            urgency: r.analysis.urgency,
            summary: r.analysis.summary,
            suggestedResponse: r.analysis.suggestedResponse,
            suggestedTasks: r.analysis.suggestedTasks ?? [],
          },
        },
      },
    });
  }

  console.log("Seeding improvement tasks…");
  for (const t of IMPROVEMENT_TASKS) {
    await prisma.improvementTask.upsert({
      where: { id: t.id },
      update: {},
      create: {
        id: t.id,
        hotelId: t.hotelId,
        title: t.title,
        description: t.description,
        department: t.department,
        topic: t.topic,
        priority: t.priority,
        priorityScore: t.priorityScore,
        negativeMentions: t.negativeMentions,
        suggestedAction: t.suggestedAction,
        expectedImpact: t.expectedImpact,
        status: t.status,
        ownerName: t.ownerName,
        dueDate: t.dueDate ? new Date(t.dueDate) : null,
        evidence: {
          connect: t.evidenceReviewIds.map((id) => ({ id })),
        },
      },
    });
  }

  console.log("✅ Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
