import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { slugify } from "@/lib/utils";

// GET /api/articles  -> list all articles (sidebar + search)
export async function GET(request) {
  try {
    const db = await getDb();
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q");

    const filter = q
      ? { $or: [{ title: { $regex: q, $options: "i" } }, { tags: { $regex: q, $options: "i" } }] }
      : {};

    const articles = await db
      .collection("articles")
      .find(filter, { projection: { content: 0 } })
      .sort({ updatedAt: -1 })
      .toArray();

    return NextResponse.json(articles);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/articles -> create a new article
export async function POST(request) {
  try {
    const body = await request.json();
    const title = (body.title || "Untitled").trim();
    const db = await getDb();

    let slug = slugify(title) || "untitled";
    const existing = await db.collection("articles").findOne({ slug });
    if (existing) slug = `${slug}-${Date.now().toString(36)}`;

    const courseId = body.courseId || null;
    const [last] = await db
      .collection("articles")
      .find({ courseId })
      .sort({ order: -1 })
      .limit(1)
      .toArray();
    const order = last ? last.order + 1 : 0;

    const now = new Date();
    const doc = {
      title,
      slug,
      content: body.content || "",
      tags: body.tags || [],
      courseId,
      order,
      published: body.published ?? true,
      createdAt: now,
      updatedAt: now,
    };

    const result = await db.collection("articles").insertOne(doc);
    return NextResponse.json({ _id: result.insertedId, ...doc }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
