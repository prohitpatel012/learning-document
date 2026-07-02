"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export default function Sidebar() {
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null); // null = not searching
  const [data, setData] = useState({ courses: [], standalone: [] });
  const [loading, setLoading] = useState(true);
  const [openCourses, setOpenCourses] = useState({});
  const [addingCourse, setAddingCourse] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  const loadTree = useCallback(() => {
    setLoading(true);
    fetch("/api/courses")
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        setOpenCourses((prev) => {
          const next = { ...prev };
          (d.courses || []).forEach((c) => {
            if (!(c._id in next)) next[c._id] = true;
          });
          return next;
        });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadTree();
  }, [loadTree]);

  useEffect(() => {
    if (!query) {
      setSearchResults(null);
      return;
    }
    const controller = new AbortController();
    fetch(`/api/articles?q=${encodeURIComponent(query)}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((list) => setSearchResults(Array.isArray(list) ? list : []))
      .catch(() => {});
    return () => controller.abort();
  }, [query]);

  const handleCreateCourse = async () => {
    const title = newCourseTitle.trim();
    if (!title) {
      setAddingCourse(false);
      return;
    }
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const course = await res.json();
    setOpenCourses((prev) => ({ ...prev, [course._id]: true }));
    setNewCourseTitle("");
    setAddingCourse(false);
    loadTree();
  };

  const handleMove = async (articleId, direction, e) => {
    e.preventDefault();
    e.stopPropagation();
    await fetch(`/api/articles/${articleId}/move`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ direction }),
    });
    loadTree();
    router.refresh();
  };

  const toggleCourse = (id) => {
    setOpenCourses((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderArticleRow = (a, siblingsCount, index) => {
    const active = pathname === `/article/${a.slug}`;
    return (
      <li key={a._id} className="relative group/row">
        <Link
          href={`/article/${a.slug}`}
          className={`flex items-center gap-2 pl-4 pr-1 py-1.5 rounded-md text-sm transition-colors ${
            active ? "bg-white/10 text-white" : "text-spineMuted hover:text-white hover:bg-white/5"
          }`}
        >
          <span className="text-[11px] font-mono text-spineMuted/70 w-4 shrink-0">
            {index + 1}
          </span>
          <span className="truncate flex-1">{a.title}</span>
          <span className="hidden group-hover/row:flex items-center gap-0.5 shrink-0">
            <button
              onClick={(e) => handleMove(a._id, "up", e)}
              title="Move up"
              className="text-spineMuted hover:text-white px-1 disabled:opacity-30"
              disabled={index === 0}
            >
              ↑
            </button>
            <button
              onClick={(e) => handleMove(a._id, "down", e)}
              title="Move down"
              className="text-spineMuted hover:text-white px-1 disabled:opacity-30"
              disabled={index === siblingsCount - 1}
            >
              ↓
            </button>
          </span>
        </Link>
      </li>
    );
  };

  const totalArticles =
    data.standalone.length + data.courses.reduce((n, c) => n + c.articles.length, 0);

  return (
    <aside className="w-72 shrink-0 bg-spine text-white flex flex-col h-screen sticky top-0">
      <div className="px-5 pt-6 pb-4 border-b border-white/10">
        <Link href="/" className="font-display text-lg font-semibold tracking-tight text-white">
          ⌘ Docs
        </Link>
        <p className="text-xs text-spineMuted mt-1">your knowledge, written down</p>
      </div>

      <div className="px-4 pt-4">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search articles…"
          className="w-full bg-white/5 border border-white/10 rounded-md px-3 py-2 text-sm text-white placeholder-spineMuted focus:outline-none focus:ring-1 focus:ring-teal"
        />
      </div>

      <div className="mx-4 mt-3 grid grid-cols-2 gap-2">
        <Link
          href="/editor"
          className="text-center bg-teal hover:bg-teal/90 transition-colors text-white text-sm font-medium rounded-md py-2"
        >
          + Article
        </Link>
        <button
          onClick={() => setAddingCourse(true)}
          className="text-center bg-white/10 hover:bg-white/15 transition-colors text-white text-sm font-medium rounded-md py-2"
        >
          + Course
        </button>
      </div>

      {addingCourse && (
        <div className="mx-4 mt-2 flex gap-1">
          <input
            autoFocus
            value={newCourseTitle}
            onChange={(e) => setNewCourseTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCreateCourse();
              if (e.key === "Escape") setAddingCourse(false);
            }}
            placeholder="Course name…"
            className="flex-1 bg-white/5 border border-white/10 rounded-md px-2 py-1.5 text-sm text-white placeholder-spineMuted focus:outline-none focus:ring-1 focus:ring-amber"
          />
          <button
            onClick={handleCreateCourse}
            className="text-xs px-2 rounded-md bg-amber text-white"
          >
            Add
          </button>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto px-2 py-4 mt-2">
        {loading && <p className="px-3 text-xs text-spineMuted">Loading…</p>}

        {!loading && searchResults && (
          <>
            <p className="px-3 text-[11px] font-mono uppercase tracking-wider text-spineMuted mb-1">
              {searchResults.length} result{searchResults.length === 1 ? "" : "s"}
            </p>
            <ul className="space-y-0.5">
              {searchResults.map((a) => {
                const active = pathname === `/article/${a.slug}`;
                return (
                  <li key={a._id}>
                    <Link
                      href={`/article/${a.slug}`}
                      className={`flex items-center gap-2 pl-4 pr-3 py-1.5 rounded-md text-sm transition-colors ${
                        active ? "bg-white/10 text-white" : "text-spineMuted hover:text-white hover:bg-white/5"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full shrink-0 bg-white/20" />
                      <span className="truncate">{a.title}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        {!loading && !searchResults && (
          <>
            {totalArticles === 0 && data.courses.length === 0 && (
              <p className="px-3 text-xs text-spineMuted">
                Nothing written yet. Start a course, or write a standalone article.
              </p>
            )}

            {data.courses.map((course) => (
              <div key={course._id} className="mb-1">
                <button
                  onClick={() => toggleCourse(course._id)}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-left"
                >
                  <span className="text-spineMuted text-[10px] w-3">
                    {openCourses[course._id] ? "▾" : "▸"}
                  </span>
                  <span className="text-xs font-mono uppercase tracking-wider text-amber truncate">
                    {course.title}
                  </span>
                  <span className="text-[10px] text-spineMuted ml-auto">
                    {course.articles.length}
                  </span>
                </button>
                {openCourses[course._id] && (
                  <ul className="space-y-0.5 border-l border-white/10 ml-4">
                    {course.articles.map((a, i) =>
                      renderArticleRow(a, course.articles.length, i)
                    )}
                    {course.articles.length === 0 && (
                      <li className="pl-4 text-[11px] text-spineMuted py-1">
                        No articles yet
                      </li>
                    )}
                  </ul>
                )}
              </div>
            ))}

            {data.standalone.length > 0 && (
              <div className="mt-2">
                <p className="px-3 text-[11px] font-mono uppercase tracking-wider text-spineMuted mb-1">
                  Standalone
                </p>
                <ul className="space-y-0.5">
                  {data.standalone.map((a, i) =>
                    renderArticleRow(a, data.standalone.length, i)
                  )}
                </ul>
              </div>
            )}
          </>
        )}
      </nav>

      <div className="px-5 py-3 border-t border-white/10 text-[11px] text-spineMuted">
        {totalArticles} article{totalArticles === 1 ? "" : "s"} · {data.courses.length} course
        {data.courses.length === 1 ? "" : "s"}
      </div>
    </aside>
  );
}
