import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { slugify } from "@/lib/utils";

// GET /api/courses -> all courses (with their articles, in order) + standalone articles
export async function GET() {
  try {
    const db = await getDb();

    const courses = await db.collection("courses").find({}).sort({ order: 1 }).toArray();
    const articles = await db
      .collection("articles")
      .find({}, { projection: { content: 0 } })
      .sort({ order: 1 })
      .toArray();

    const withArticles = courses.map((c) => {
      const id = c._id.toString();
      return {
        ...c,
        articles: articles.filter((a) => a.courseId === id),
      };
    });

    const standalone = articles.filter((a) => !a.courseId);

    return NextResponse.json({ courses: withArticles, standalone });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/courses -> create a new course (a container you'll add ordered articles to)
export async function POST(request) {
  try {
    const body = await request.json();
    const title = (body.title || "Untitled course").trim();
    const db = await getDb();

    let slug = slugify(title) || "course";
    const existing = await db.collection("courses").findOne({ slug });
    if (existing) slug = `${slug}-${Date.now().toString(36)}`;

    const last = await db
      .collection("courses")
      .find({})
      .sort({ order: -1 })
      .limit(1)
      .toArray();
    const order = last.length ? last[0].order + 1 : 0;

    const doc = { title, slug, order, createdAt: new Date() };
    const result = await db.collection("courses").insertOne(doc);

    return NextResponse.json({ _id: result.insertedId, ...doc, articles: [] }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
