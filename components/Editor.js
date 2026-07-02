"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import MarkdownRenderer from "@/components/MarkdownRenderer";

const PLACEHOLDER = `# Getting started

Write your article using markdown. Headers, subheaders, lists, and code all work.

## Installation

Explain the setup here.

\`\`\`bash
npm install your-package
\`\`\`

### A smaller detail

Use third-level headers for finer sub-points.
`;

export default function Editor({ initial }) {
  const router = useRouter();
  const [title, setTitle] = useState(initial?.title || "");
  const [tags, setTags] = useState(initial?.tags?.join(", ") || "");
  const [content, setContent] = useState(initial?.content || "");
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState(initial?.courseId || "");
  const [creatingCourse, setCreatingCourse] = useState(false);
  const [newCourseTitle, setNewCourseTitle] = useState("");

  const isEditing = Boolean(initial?._id);

  useEffect(() => {
    fetch("/api/courses")
      .then((r) => r.json())
      .then((d) => setCourses(d.courses || []))
      .catch(() => {});
  }, []);

  const handleCourseChange = async (e) => {
    const value = e.target.value;
    if (value === "__new__") {
      setCreatingCourse(true);
      return;
    }
    setCourseId(value);
  };

  const handleCreateCourse = async () => {
    const name = newCourseTitle.trim();
    if (!name) {
      setCreatingCourse(false);
      return;
    }
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: name }),
    });
    const course = await res.json();
    setCourses((prev) => [...prev, { ...course, articles: [] }]);
    setCourseId(course._id);
    setNewCourseTitle("");
    setCreatingCourse(false);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      alert("Give your article a title first.");
      return;
    }
    setSaving(true);
    const payload = {
      title,
      content,
      courseId: courseId || null,
      tags: tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
    };

    try {
      const res = await fetch(
        isEditing ? `/api/articles/${initial._id}` : "/api/articles",
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const saved = await res.json();
      router.push(`/article/${saved.slug}`);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col h-screen">
      <div className="border-b border-line px-6 py-4 flex items-center gap-3 shrink-0 bg-white flex-wrap">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Article title"
          className="font-display text-xl font-semibold flex-1 min-w-[180px] outline-none placeholder-ink/30"
        />

        {!creatingCourse ? (
          <select
            value={courseId}
            onChange={handleCourseChange}
            className="text-sm border border-line rounded-md px-2 py-1.5 outline-none bg-white text-ink/80 max-w-[180px]"
          >
            <option value="">No course</option>
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.title}
              </option>
            ))}
            <option value="__new__">+ New course…</option>
          </select>
        ) : (
          <div className="flex gap-1">
            <input
              autoFocus
              value={newCourseTitle}
              onChange={(e) => setNewCourseTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateCourse();
                if (e.key === "Escape") setCreatingCourse(false);
              }}
              placeholder="Course name…"
              className="text-sm border border-line rounded-md px-2 py-1.5 outline-none w-36"
            />
            <button
              onClick={handleCreateCourse}
              className="text-xs px-2 rounded-md bg-amber text-white"
            >
              Add
            </button>
          </div>
        )}

        <input
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="tags, comma separated"
          className="text-sm w-44 outline-none border border-line rounded-md px-3 py-1.5 placeholder-ink/30"
        />
        <button
          onClick={() => setShowPreview((s) => !s)}
          className="text-sm px-3 py-1.5 rounded-md border border-line hover:border-teal transition-colors"
        >
          {showPreview ? "Hide preview" : "Show preview"}
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="text-sm px-4 py-1.5 rounded-md bg-teal text-white disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>

      <div className={`flex-1 grid ${showPreview ? "grid-cols-2" : "grid-cols-1"} min-h-0`}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={PLACEHOLDER}
          spellCheck={false}
          className="resize-none w-full h-full p-6 font-mono text-sm outline-none border-r border-line bg-white placeholder-ink/25 leading-relaxed"
        />
        {showPreview && (
          <div className="overflow-y-auto p-6 bg-paper">
            <MarkdownRenderer content={content} />
          </div>
        )}
      </div>
    </div>
  );
}
