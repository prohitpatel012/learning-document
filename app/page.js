import Link from "next/link";
import { getDb } from "@/lib/mongodb";
import { excerpt } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function getArticles() {
  const db = await getDb();
  return db.collection("articles").find({}).sort({ updatedAt: -1 }).toArray();
}

export default async function HomePage() {
  const articles = await getArticles();

  return (
    <div className="max-w-4xl mx-auto px-8 py-14">
      <p className="font-mono text-xs uppercase tracking-widest text-teal mb-2">Workspace</p>
      <h1 className="font-display text-4xl font-bold tracking-tight mb-3">Your documentation</h1>
      <p className="text-ink/60 mb-10">
        Every article you write lives here, indexed on the left. Pick one up, or start a new page.
      </p>

      {articles.length === 0 ? (
        <div className="border border-dashed border-line rounded-lg p-10 text-center">
          <p className="text-ink/60 mb-4">Nothing written yet.</p>
          <Link href="/editor" className="inline-block bg-teal text-white text-sm px-4 py-2 rounded-md">
            Write your first article
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {articles.map((a) => (
            <Link
              key={a._id.toString()}
              href={`/article/${a.slug}`}
              className="block border border-line rounded-lg p-5 hover:border-teal/60 hover:shadow-sm transition-all bg-white"
            >
              <h2 className="font-display text-lg font-semibold mb-1">{a.title}</h2>
              <p className="text-sm text-ink/60 leading-relaxed">{excerpt(a.content)}</p>
              <p className="text-[11px] font-mono text-spineMuted mt-3">
                Updated {new Date(a.updatedAt).toLocaleDateString()}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
