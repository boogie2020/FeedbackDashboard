/**
 * Real reviews collected in a one-off manual pull from the Google listing pages
 * referenced in the ReviewTarget_*.txt files (repo root).
 *
 * ⚠️ This was a single, manual, read-only collection round done at the owner's
 * request to preview real data in the dashboard. Ongoing automated scraping of
 * Google pages is NOT implemented (see docs/project_context.md §3) — production
 * ingestion should use official APIs, approved providers, or manual import.
 *
 * Raw entries are enriched at module load with the heuristic analyzer so they
 * get sentiment / topics / departments like the mock corpus. Relative Google
 * dates ("2 months ago") are approximated to ISO dates at collection time.
 */
import { heuristicAnalyze } from "./ai/analyze";
import { hotelName } from "./hotels";
import type { Department, HotelId, Language, Review, SourceType, Topic } from "./types";

interface RawScrapedReview {
  id: string;
  hotelId: HotelId;
  sourceId: string;
  sourceType: SourceType;
  reviewerName: string;
  rating: number;
  language: Language;
  text: string;
  translatedText?: string;
  /** Approximate — converted from Google's relative date at collection time. */
  reviewDate: string;
  managerResponse?: string;
}

/**
 * Collected 2026-06-12 in a single manual, read-only pass through the user's
 * own Chrome session. Sources: the Google Travel listings (Gord & Glyn hotels)
 * and the Google Maps / Business listings (Minime Hub, Minime Home, Gord
 * Kitchen, Glyn Thai Cuisine). Relative Google dates ("4 months ago") are
 * approximated to ISO dates. English `translatedText` is provided for the
 * Thai / Korean / Chinese / European-language reviews so the heuristic
 * analyzer can classify sentiment and topics.
 */
const RAW_SCRAPED: RawScrapedReview[] = [
  // ───────────── Gord Chiangmai (hotel · Google Travel) ─────────────
  {
    id: "sc-gc-1",
    hotelId: "gord-chiangmai",
    sourceId: "gord-google-travel",
    sourceType: "google_travel",
    reviewerName: "Mollika Bashar",
    rating: 5,
    language: "en",
    text: "Absolutely loved my stay here at this hotel. The service was amazing. One morning I had an early pick up for a tour, they made me a sandwich to go. So unexpected and so sweet. They were very helpful with locations and recommending various places.",
    reviewDate: "2026-02-12",
  },
  {
    id: "sc-gc-2",
    hotelId: "gord-chiangmai",
    sourceId: "gord-google-travel",
    sourceType: "google_travel",
    reviewerName: "Bruce Breadner",
    rating: 5,
    language: "en",
    text: "Very pleasant stay at Gord Chiang Mai Hotel. It's very clean, my room refreshed daily and also restocked fresh water. It's very cute, comfortable and perfectly located. Staff are wonderful.",
    reviewDate: "2026-05-29",
  },
  {
    id: "sc-gc-3",
    hotelId: "gord-chiangmai",
    sourceId: "gord-google-travel",
    sourceType: "google_travel",
    reviewerName: "Yaya Smith",
    rating: 5,
    language: "en",
    text: "Great hotel for the price. The owners/front desk employees are so helpful and kind. Ideally located near night markets, temples and nightlife activities, but still very quiet at night. Clean, spacious rooms with basic amenities.",
    reviewDate: "2025-12-12",
  },
  {
    id: "sc-gc-4",
    hotelId: "gord-chiangmai",
    sourceId: "gord-google-travel",
    sourceType: "google_travel",
    reviewerName: "Rakdaow Pritchard",
    rating: 5,
    language: "en",
    text: "We walked through this little local street and saw GORD, a very charming hotel with character, like a hidden oasis on a very hot day. So we stopped for lunch. Love the oasis atmosphere, so relaxing. Staff was well trained, so welcoming.",
    reviewDate: "2026-02-12",
  },
  {
    id: "sc-gc-5",
    hotelId: "gord-chiangmai",
    sourceId: "gord-google-travel",
    sourceType: "google_travel",
    reviewerName: "ARUNEE B.",
    rating: 5,
    language: "th",
    text: "เป็นที่พักที่น่ารักอบอุ่นมากๆ ที่พักอยู่ในคูเมืองเดินทางง่าย สะดวก ใกล้สถานที่สำคัญหลายจุด เดินไปร้านค้า ร้านอาหารก็สะดวก ห้องพักสะอาด จัดเป็นสัดส่วนดี ห้องกว้างขวาง มีตู้เย็น ตู้เซฟ น้ำอุ่น พร้อมบริการ",
    translatedText:
      "A very lovely, warm place to stay. Located in the old city moat area, easy and convenient to get around, near many key attractions. Easy to walk to shops and restaurants. Clean, well-organised, spacious rooms with a fridge, safe and hot water.",
    reviewDate: "2026-01-12",
  },
  {
    id: "sc-gc-6",
    hotelId: "gord-chiangmai",
    sourceId: "gord-google-travel",
    sourceType: "google_travel",
    reviewerName: "Callme Onion",
    rating: 5,
    language: "th",
    text: "ประทับใจมากค่ะ ห้องสะอาด สะดวกสบาย มีชุดแปรงสีฟันเตรียมให้พร้อม ห้องน้ำใหญ่ อาหารก็อร่อย เน็ตแรง ทีวีดูเน็ตฟลิกซ์ได้ ถ้ามาเชียงใหม่รอบหน้าจะกลับมาพักอีกค่ะ เป็นประสบการณ์ที่ดีมากๆเลย",
    translatedText:
      "Very impressed. Clean, comfortable room with a toothbrush set ready, a big bathroom, delicious food, strong internet, and a TV with Netflix. If I come to Chiang Mai again I'll stay here again. A really great experience.",
    reviewDate: "2025-12-12",
  },
  {
    id: "sc-gc-7",
    hotelId: "gord-chiangmai",
    sourceId: "gord-google-travel",
    sourceType: "google_travel",
    reviewerName: "Siri MTL",
    rating: 5,
    language: "th",
    text: "น้องๆที่เคาเตอร์ต้อนรับ ดูแลดีมาก สุภาพ ให้คำแนะนำสถานที่ท่องเที่ยวได้ด้วย ห้องพักสะอาด มีกลิ่นหอมอ่อนๆ ภายในที่พักบรรยากาศดี ร่มรื่น มีที่จอดรถยนต์ ด้านหน้า",
    translatedText:
      "The young reception staff took great care, polite, and could recommend places to visit. Clean rooms with a faint pleasant scent, a nice shady atmosphere, and parking out front.",
    reviewDate: "2025-10-12",
  },
  {
    id: "sc-gc-8",
    hotelId: "gord-chiangmai",
    sourceId: "gord-google-travel",
    sourceType: "google_travel",
    reviewerName: "Chuthi",
    rating: 5,
    language: "th",
    text: "ร้านแบบนี้แหละที่ตามหา นั่งเสพบรรยากาศได้ เมนูอาหารหลากหลายมาก ครบจบที่เดียวทั้งคาว หวาน เครื่องดื่ม ไอศกรีม ที่สำคัญบริการดีและได้รับอาหารไวมากค่ะ",
    translatedText:
      "Exactly the kind of place I was looking for — you can sit and soak up the atmosphere. The menu is very varied, everything in one place: savoury, sweet, drinks, ice cream. Importantly the service is good and the food arrived very fast.",
    reviewDate: "2025-12-12",
  },

  // ───────────── Glyn Chiangmai (hotel · Google Travel) ─────────────
  {
    id: "sc-gl-1",
    hotelId: "glyn-chiangmai",
    sourceId: "glyn-google-travel",
    sourceType: "google_travel",
    reviewerName: "Desiree Walker",
    rating: 5,
    language: "en",
    text: "We came here for lunch. We have a large family with a lot of children. Not only did we enjoy the food but every single child loved what they got! The service is TOP notch.",
    reviewDate: "2026-04-12",
  },
  {
    id: "sc-gl-2",
    hotelId: "glyn-chiangmai",
    sourceId: "glyn-google-travel",
    sourceType: "google_travel",
    reviewerName: "Pornpimol Jintaviwatwong",
    rating: 5,
    language: "th",
    text: "ประทับใจ ทุกอย่าง อาหาร เครื่องดื่มอร่อยราคาไม่แพง พนักงานดูแลดีมาก ห้องสะอาด ที่นอนนอนสบายมากค่ะ จากที่พักเดินไปถนนคนเดินสะดวกมากค่ะ",
    translatedText:
      "Impressed with everything — food and drinks delicious and not expensive, staff took great care, clean room, very comfortable bed. Easy to walk to the walking street from the accommodation.",
    reviewDate: "2026-01-12",
  },
  {
    id: "sc-gl-3",
    hotelId: "glyn-chiangmai",
    sourceId: "glyn-google-travel",
    sourceType: "google_travel",
    reviewerName: "Udom Jintaviwatwong",
    rating: 5,
    language: "th",
    text: "ที่พักดีมาก สะอาด พนักงานบริการดี ที่สำคัญอาหารอร่อยราคาไม่แพงด้วย 👍",
    translatedText:
      "Very good place, clean, good service, and importantly the food is delicious and inexpensive too 👍",
    reviewDate: "2026-01-12",
  },
  {
    id: "sc-gl-4",
    hotelId: "glyn-chiangmai",
    sourceId: "glyn-google-travel",
    sourceType: "google_travel",
    reviewerName: "Sawanee D.",
    rating: 5,
    language: "th",
    text: "มาแวะทานอาหารหลายครั้งแล้ว อาหารอร่อยทุกอย่าง บรรยากาศสงบดี ร้านตกแต่งสวย สะอาด ข้าวราดกระเพราเนื้อพริกแห้งอร่อยมาก",
    translatedText:
      "I've stopped by to eat several times. Everything is delicious, the atmosphere is calm, the place is beautifully decorated and clean. The dried-chilli beef basil rice is very tasty.",
    reviewDate: "2025-12-12",
  },
  {
    id: "sc-gl-5",
    hotelId: "glyn-chiangmai",
    sourceId: "glyn-google-travel",
    sourceType: "google_travel",
    reviewerName: "Sihyan Fan",
    rating: 5,
    language: "en",
    text: "Beautiful aesthetic, thoughtfully designed. Check-in and checkout were intuitive and effortless. The open concept layout allowed natural light to illuminate every corner.",
    reviewDate: "2025-06-12",
  },
  {
    id: "sc-gl-6",
    hotelId: "glyn-chiangmai",
    sourceId: "glyn-google-travel",
    sourceType: "google_travel",
    reviewerName: "Patthamakarn Rabeng",
    rating: 5,
    language: "th",
    text: "ไม่ได้ใช้บริการห้องพัก แต่ตั้งใจมารับประทานอาหารกลางวัน รสชาติอร่อย เต็ม 10 ราคาไม่แพง เมนูง่ายๆ อาหารจานเดียว มีทั้งเมนูกินเล่น และเมนูเช้า",
    translatedText:
      "I didn't use the rooms, but came specifically for lunch. The taste is delicious, a full 10, not expensive. Simple single-plate dishes, snacks and breakfast menus too.",
    reviewDate: "2025-07-12",
  },
  {
    id: "sc-gl-7",
    hotelId: "glyn-chiangmai",
    sourceId: "glyn-google-travel",
    sourceType: "google_travel",
    reviewerName: "Khun Nawarat B",
    rating: 5,
    language: "th",
    text: "ที่พักเปิดใหม่น่ารักมากกก อยู่ติดกับถนนคนเดินวันอาทิตย์เลย ห้องพักสะอาด มีร้านอาหารในโรงแรมบริการ น้องพนักงานน่ารัก บริการดีมาก ยิ้มแย้มแจ่มใส เดี๋ยวกลับมาอีกแน่นอนค่ะ",
    translatedText:
      "A lovely newly-opened place, right next to the Sunday walking street. Clean rooms, an in-hotel restaurant, lovely staff, very good service, cheerful and smiling. I'll definitely be back.",
    reviewDate: "2025-06-12",
  },
  {
    id: "sc-gl-8",
    hotelId: "glyn-chiangmai",
    sourceId: "glyn-google-travel",
    sourceType: "google_travel",
    reviewerName: "Orawan Sirihana",
    rating: 5,
    language: "en",
    text: "Located in the old town city center, I came here for lunch, food was amazing, egg was not over cooking that's the way I like.",
    reviewDate: "2026-01-12",
  },

  // ───────────── Minime Hub (hotel · Google Business) ─────────────
  {
    id: "sc-mhub-1",
    hotelId: "minime-hub",
    sourceId: "minimehub-google-business",
    sourceType: "google_business",
    reviewerName: "razanzio",
    rating: 5,
    language: "en",
    text: "loved it🥰 great place 😍",
    reviewDate: "2026-02-27",
  },
  {
    id: "sc-mhub-2",
    hotelId: "minime-hub",
    sourceId: "minimehub-google-business",
    sourceType: "google_business",
    reviewerName: "다롱다롱",
    rating: 5,
    language: "other",
    text: "가성비 개쩌는 숙소 6인가족 너무 편하게 놀다갑니다. 다좋은데 단점은 하수구냄새가 좀있음 특히 4번방ㅋ 3번방은 냄새안남 그리고 소음이 좀심함 그래도 가격대비 위치랑 방 진짜 최고 ㅋㅋ 침대가 3개이상임",
    translatedText:
      "Amazing value for money — our family of 6 stayed very comfortably. Everything's good; the only downside is a bit of a drain smell, especially in room 4 (room 3 had none), and the noise was a little much. Still, for the price the location and rooms are honestly the best. More than 3 beds.",
    reviewDate: "2026-01-09",
  },
  {
    id: "sc-mhub-3",
    hotelId: "minime-hub",
    sourceId: "minimehub-google-business",
    sourceType: "google_business",
    reviewerName: "Siobhan Uy",
    rating: 5,
    language: "en",
    text: "We did book this accommodation through Agoda and there was a discrepancy that the host helped resolve quickly and kindly. Great communication.",
    reviewDate: "2025-12-05",
  },
  {
    id: "sc-mhub-4",
    hotelId: "minime-hub",
    sourceId: "minimehub-google-business",
    sourceType: "google_business",
    reviewerName: "Yamctn",
    rating: 5,
    language: "th",
    text: "ไปพักช่วงหยุดยาว ได้ราคาดี ไปทั้งหมด 5 คน แต่มินิมีฮับ 3 สามารถอยู่ได้ถึง 8 คนเลย มีผ้าเช็ดตัวให้ด้วย",
    translatedText:
      "Stayed over a long holiday and got a good price. We went as a group of 5, but Minime Hub 3 can sleep up to 8. Towels provided too.",
    reviewDate: "2025-10-31",
  },
  {
    id: "sc-mhub-5",
    hotelId: "minime-hub",
    sourceId: "minimehub-google-business",
    sourceType: "google_business",
    reviewerName: "Khanitta Bunchoo",
    rating: 5,
    language: "th",
    text: "ที่พักดีมาก สะดวกสบาย กว้างขวาง",
    translatedText: "Very good place, comfortable and spacious.",
    reviewDate: "2025-10-31",
  },
  {
    id: "sc-mhub-6",
    hotelId: "minime-hub",
    sourceId: "minimehub-google-business",
    sourceType: "google_business",
    reviewerName: "Dear Family",
    rating: 5,
    language: "en",
    text: "We had a wonderful stay here during our family trip. The room was very spacious, and my kids said they had the best bed.",
    reviewDate: "2025-09-05",
  },
  {
    id: "sc-mhub-7",
    hotelId: "minime-hub",
    sourceId: "minimehub-google-business",
    sourceType: "google_business",
    reviewerName: "Joanot Martinez-Mora",
    rating: 5,
    language: "other",
    text: "Espai gran. Lavabos grans i habitacions grans, 1 nevera. Ben situat al centre.",
    translatedText:
      "Big space. Big bathrooms and big rooms, one fridge. Well located in the centre.",
    reviewDate: "2025-08-08",
  },
  {
    id: "sc-mhub-8",
    hotelId: "minime-hub",
    sourceId: "minimehub-google-business",
    sourceType: "google_business",
    reviewerName: "Serena Amato",
    rating: 5,
    language: "other",
    text: "L'hotel è dall'altra parte rispetto al wat che volevo visitare. Ma poi si fanno 4 passi in più nel pieno centro di Chiang Mai. Camere ampie e pulite.",
    translatedText:
      "The hotel is on the opposite side from the temple I wanted to visit, but then it's just a few extra steps in the very centre of Chiang Mai. Rooms are large and clean.",
    reviewDate: "2025-08-08",
  },
  {
    id: "sc-mhub-9",
    hotelId: "minime-hub",
    sourceId: "minimehub-google-business",
    sourceType: "google_business",
    reviewerName: "黃愛倫",
    rating: 5,
    language: "zh",
    text: "謝謝款待6天5夜，家庭房很舒適，空間大，位置方便。",
    translatedText:
      "Thank you for hosting us for 6 days and 5 nights. The family room was very comfortable, spacious, and conveniently located.",
    reviewDate: "2025-07-04",
  },

  // ───────────── Minime Home (hotel · Google Maps) ─────────────
  {
    id: "sc-mhome-1",
    hotelId: "minime-home",
    sourceId: "minimehome-google-business",
    sourceType: "google_business",
    reviewerName: "Rich Quashne",
    rating: 5,
    language: "en",
    text: "Excellent house for staying in Chiang Mai. Three bedrooms were perfect for us, and multiple bathrooms allowed us to get ready faster. House was clean and comfortable — excellent living room with internet TV, dining area and kitchen.",
    reviewDate: "2025-06-12",
  },
  {
    id: "sc-mhome-2",
    hotelId: "minime-home",
    sourceId: "minimehome-google-business",
    sourceType: "google_business",
    reviewerName: "พรพรรณ นารินทรรักษ์",
    rating: 5,
    language: "th",
    text: "บ้านพักอยู่ในตัวเมือง หาของทานง่าย สะดวกสบาย เหมาะกับมาพักเป็นกลุ่ม เจ้าของบ้านใจดี น่ารักค่ะ",
    translatedText:
      "The house is in the city, easy to find food, comfortable, great for staying as a group. The owner is kind and lovely.",
    reviewDate: "2026-01-12",
  },
  {
    id: "sc-mhome-3",
    hotelId: "minime-home",
    sourceId: "minimehome-google-business",
    sourceType: "google_business",
    reviewerName: "Penpisut Budakosar",
    rating: 5,
    language: "th",
    text: "เข้าพักเป็นกลุ่มใหญ่ ที่พักสะดวกสะบาย แอร์เย็น อยู่ใกล้แหล่งที่กินและตลาด สามารถซื้ออาหารมาทานร่วมกันได้ ห้องนอนกว้าง และมีหลายห้อง",
    translatedText:
      "Stayed as a large group. Comfortable, cool air conditioning, near places to eat and markets, you can buy food to eat together. Big bedrooms and several of them.",
    reviewDate: "2024-06-12",
  },

  // ───────────── Gord Kitchen (restaurant · Google Maps) ─────────────
  {
    id: "sc-gk-1",
    hotelId: "gord-kitchen",
    sourceId: "gordkitchen-google-business",
    sourceType: "google_business",
    reviewerName: "KL",
    rating: 5,
    language: "en",
    text: "A very enjoyable breakfast, with both Western and Thai options. The menu is available all day, which is great 😍",
    reviewDate: "2026-03-12",
  },
  {
    id: "sc-gk-2",
    hotelId: "gord-kitchen",
    sourceId: "gordkitchen-google-business",
    sourceType: "google_business",
    reviewerName: "kevin misamore",
    rating: 5,
    language: "en",
    text: "Some of the best food I have had in Thailand so far. Also a nice clean, relaxing atmosphere. Actually came back two days in a row to try more food. The flavors and quality of food are consistently great.",
    reviewDate: "2025-12-12",
  },
  {
    id: "sc-gk-3",
    hotelId: "gord-kitchen",
    sourceId: "gordkitchen-google-business",
    sourceType: "google_business",
    reviewerName: "Emma Maton",
    rating: 5,
    language: "en",
    text: "Was so fortunate to stumble upon this gem today! The food is delicious, healthy and inexpensive. All the tables are surrounded by tropical greenery and there is a carp pond next to some comfortable seating.",
    reviewDate: "2025-06-12",
  },
  {
    id: "sc-gk-4",
    hotelId: "gord-kitchen",
    sourceId: "gordkitchen-google-business",
    sourceType: "google_business",
    reviewerName: "Pharsit Chusuwan",
    rating: 5,
    language: "en",
    text: "Great taste, clean, with reasonable price! Homemade pancakes and fruit salad were very nice. The most iconic dish for this place was Kao Kraprao Mu Kai Dao (stir-fried Thai basil with minced pork).",
    reviewDate: "2023-06-12",
  },

  // ───────────── Glyn Chiangmai Thai Cuisine (restaurant · Google Maps) ─────────────
  {
    id: "sc-gt-1",
    hotelId: "glyn-thai-cuisine",
    sourceId: "glynthai-google-business",
    sourceType: "google_business",
    reviewerName: "Sansanee Thipprasert",
    rating: 5,
    language: "en",
    text: "Highly recommended oasis in the city. This restaurant left a profound impression on my family and me. The quality and service far exceeded the price point — truly excellent value for money.",
    reviewDate: "2025-11-12",
  },
  {
    id: "sc-gt-2",
    hotelId: "glyn-thai-cuisine",
    sourceId: "glynthai-google-business",
    sourceType: "google_business",
    reviewerName: "Samar Surya",
    rating: 5,
    language: "en",
    text: "The decor of the place is fresh and the atmosphere good. The food is good and the mix berry smoothie was a delight. We tried the waffle fruit bowl and French toast fruit plates with caramel macchiato.",
    reviewDate: "2026-01-12",
  },
  {
    id: "sc-gt-3",
    hotelId: "glyn-thai-cuisine",
    sourceId: "glynthai-google-business",
    sourceType: "google_business",
    reviewerName: "Caroline Sutton",
    rating: 5,
    language: "en",
    text: "We stopped here for breakfast and it was a great find. The Four Treasures breakfast was a really delicious mix of flavours and beautifully done. The space is airy and cool with welcome air conditioning.",
    reviewDate: "2026-03-12",
  },
  {
    id: "sc-gt-4",
    hotelId: "glyn-thai-cuisine",
    sourceId: "glynthai-google-business",
    sourceType: "google_business",
    reviewerName: "Pharsit Chusuwan",
    rating: 5,
    language: "th",
    text: "กะเพราเนื้อดีเด่น! จัดจ้านทั้งแบบเนื้อสไลด์ แบบเนื้อสเต็ก ปกติกินแต่กะเพราหมู แต่เห็นเมนูใหม่ กะเนื้อพรีเมี่ยม เลยลองสั่งดู ไม่ผิดหวัง! รสชาติจัดจ้านแบบกะเพราไทยๆ",
    translatedText:
      "Outstanding beef basil! Bold flavours in both the sliced-beef and steak-beef versions. I usually only eat pork basil, but seeing the new premium-beef option I tried it — not disappointed! Bold, authentic Thai basil taste.",
    reviewDate: "2025-06-12",
  },
];

const COLLECTED_AT = "2026-06-12";

export const SCRAPED_REVIEWS: Review[] = RAW_SCRAPED.map((raw) => {
  const a = heuristicAnalyze({
    hotelName: hotelName(raw.hotelId),
    rating: raw.rating,
    text: raw.translatedText ?? raw.text,
    language: raw.language,
  });
  return {
    id: raw.id,
    externalId: raw.id,
    hotelId: raw.hotelId,
    sourceId: raw.sourceId,
    sourceType: raw.sourceType,
    reviewerName: raw.reviewerName,
    rating: raw.rating,
    language: raw.language,
    text: raw.text,
    translatedText: raw.translatedText,
    reviewDate: raw.reviewDate,
    scrapedAt: COLLECTED_AT,
    managerResponse: raw.managerResponse,
    isScraped: true,
    analysis: {
      sentiment: a.sentiment,
      sentimentScore: a.sentimentScore,
      topics: a.topics as Topic[],
      departments: a.departments as Department[],
      urgency: a.urgency,
      summary: a.summary,
      suggestedResponse: a.suggestedResponse,
    },
  } satisfies Review;
});
