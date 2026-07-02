import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import Editor from "@/components/Editor";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

async function getArticle(id) {
  const db = await getDb();
  try {
    return await db.collection("articles").findOne({ _id: new ObjectId(id) });
  } catch {
    return null;
  }
}

export default async function EditArticlePage({ params }) {
  const { id } = await params;
  const article = await getArticle(id);
  if (!article) notFound();

  return (
    <Editor
      initial={{
        _id: article._id.toString(),
        title: article.title,
        content: article.content,
        tags: article.tags,
        courseId: article.courseId || "",
      }}
    />
  );
}
