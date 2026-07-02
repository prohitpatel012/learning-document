import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { slugify } from "@/lib/utils";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const db = await getDb();
    const article = await db
      .collection("articles")
      .findOne({ _id: new ObjectId(id) });

    if (!article) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json(article);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const db = await getDb();
    const col = db.collection("articles");

    const current = await col.findOne({ _id: new ObjectId(id) });

    const update = {
      title: body.title,
      content: body.content,
      tags: body.tags || [],
      published: body.published ?? true,
      updatedAt: new Date(),
    };

    if (body.title) {
      update.slug = slugify(body.title);
    }

    const newCourseId = body.courseId !== undefined ? body.courseId || null : current?.courseId ?? null;
    const oldCourseId = current?.courseId ?? null;

    if (newCourseId !== oldCourseId) {
      const [last] = await col
        .find({ courseId: newCourseId })
        .sort({ order: -1 })
        .limit(1)
        .toArray();
      update.courseId = newCourseId;
      update.order = last ? last.order + 1 : 0;
    }

    await col.updateOne({ _id: new ObjectId(id) }, { $set: update });
    const updated = await col.findOne({ _id: new ObjectId(id) });

    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const db = await getDb();
    await db.collection("articles").deleteOne({ _id: new ObjectId(id) });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
