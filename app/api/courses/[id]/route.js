import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";

// PUT /api/courses/:id -> rename a course
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const db = await getDb();

    await db
      .collection("courses")
      .updateOne({ _id: new ObjectId(id) }, { $set: { title: body.title } });

    const updated = await db.collection("courses").findOne({ _id: new ObjectId(id) });
    return NextResponse.json(updated);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/courses/:id -> delete a course, its articles become standalone (not deleted)
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const db = await getDb();

    await db.collection("articles").updateMany(
      { courseId: id },
      { $set: { courseId: null, order: 0 } }
    );
    await db.collection("courses").deleteOne({ _id: new ObjectId(id) });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
