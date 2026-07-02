import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { extractHeadings } from "@/lib/utils";
import MarkdownRenderer from "@/components/MarkdownRenderer";
import TableOfContents from "@/components/TableOfContents";
import ArticleActions from "@/components/ArticleActions";
import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

async function getArticle(slug) {
  const db = await getDb();
  return db.collection("articles").findOne({ slug });
}

// If this article belongs to a course, fetch the course + its ordered
// siblings so we can show a breadcrumb and prev/next navigation.
async function getCourseContext(article) {
  if (!article.courseId) return null;
  const db = await getDb();

  const course = await db
    .collection("courses")
    .findOne({ _id: new ObjectId(article.courseId) });
  if (!course) return null;

  const siblings = await db
    .collection("articles")
    .find({ courseId: article.courseId }, { projection: { title: 1, slug: 1, order: 1 } })
    .sort({ order: 1 })
    .toArray();

  const index = siblings.findIndex((a) => a.slug === article.slug);

  return {
    course,
    prev: index > 0 ? siblings[index - 1] : null,
    next: index >= 0 && index < siblings.length - 1 ? siblings[index + 1] : null,
    position: index + 1,
    total: siblings.length,
  };
}

export default async function ArticlePage({ params }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  const headings = extractHeadings(article.content);
  const courseContext = await getCourseContext(article);

  return (
    <div className="max-w-6xl mx-auto px-8 py-10 grid grid-cols-[1fr_220px] gap-10">
      <div className="min-w-0">
        {courseContext && (
          <p className="text-xs font-mono uppercase tracking-wider text-amber mb-2">
            {courseContext.course.title} · {courseContext.position} of {courseContext.total}
          </p>
        )}
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight">{article.title}</h1>
            {article.tags?.length > 0 && (
              <div className="flex gap-2 mt-2">
                {article.tags.map((t) => (
                  <span
                    key={t}
                    className="text-[11px] font-mono px-2 py-0.5 rounded bg-amber/10 text-amber"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>
          <ArticleActions id={article._id.toString()} />
        </div>
        <MarkdownRenderer content={article.content} />

        {courseContext && (courseContext.prev || courseContext.next) && (
          <div className="mt-10 pt-6 border-t border-line flex items-center justify-between gap-4">
            {courseContext.prev ? (
              <Link
                href={`/article/${courseContext.prev.slug}`}
                className="flex-1 text-sm border border-line rounded-lg px-4 py-3 hover:border-teal transition-colors"
              >
                <span className="block text-[11px] text-ink/50">← Previous</span>
                <span className="font-medium">{courseContext.prev.title}</span>
              </Link>
            ) : (
              <div className="flex-1" />
            )}
            {courseContext.next ? (
              <Link
                href={`/article/${courseContext.next.slug}`}
                className="flex-1 text-sm border border-line rounded-lg px-4 py-3 text-right hover:border-teal transition-colors"
              >
                <span className="block text-[11px] text-ink/50">Next →</span>
                <span className="font-medium">{courseContext.next.title}</span>
              </Link>
            ) : (
              <div className="flex-1" />
            )}
          </div>
        )}
      </div>
      <div className="hidden lg:block">
        <TableOfContents headings={headings} />
      </div>
    </div>
  );
}
