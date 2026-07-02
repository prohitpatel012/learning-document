"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ArticleActions({ id }) {
  const router = useRouter();

  const handleDelete = async () => {
    if (!confirm("Delete this article? This can't be undone.")) return;
    await fetch(`/api/articles/${id}`, { method: "DELETE" });
    router.push("/");
    router.refresh();
  };

  return (
    <div className="flex gap-2 shrink-0">
      <Link
        href={`/editor/${id}`}
        className="text-sm px-3 py-1.5 rounded-md border border-line hover:border-teal hover:text-teal transition-colors"
      >
        Edit
      </Link>
      <button
        onClick={handleDelete}
        className="text-sm px-3 py-1.5 rounded-md border border-line text-red-500 hover:border-red-400 hover:bg-red-50 transition-colors"
      >
        Delete
      </button>
    </div>
  );
}
