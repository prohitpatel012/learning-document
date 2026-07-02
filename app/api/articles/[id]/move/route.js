import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";

// POST /api/articles/:id/move  body: { direction: "up" | "down" }
// Swaps this article's order with its nearest sibling in the same course.
export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const { direction } = await request.json();
    const db = await getDb();
    const col = db.collection("articles");

    const current = await col.findOne({ _id: new ObjectId(id) });
    if (!current) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const courseId = current.courseId ?? null;
    const siblingQuery =
      direction === "up"
        ? { courseId, order: { $lt: current.order } }
        : { courseId, order: { $gt: current.order } };
    const siblingSort = direction === "up" ? { order: -1 } : { order: 1 };

    const [sibling] = await col.find(siblingQuery).sort(siblingSort).limit(1).toArray();

    if (!sibling) {
      // Already first/last in its group, nothing to do.
      return NextResponse.json({ ok: true, moved: false });
    }

    await col.updateOne({ _id: current._id }, { $set: { order: sibling.order } });
    await col.updateOne({ _id: sibling._id }, { $set: { order: current.order } });

    return NextResponse.json({ ok: true, moved: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
