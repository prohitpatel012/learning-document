export default function TableOfContents({ headings }) {
  if (!headings || headings.length === 0) return null;

  return (
    <div className="sticky top-8">
      <p className="text-xs font-mono uppercase tracking-wider text-spineMuted mb-3">On this page</p>
      <ul className="space-y-2 border-l border-line">
        {headings.map((h) => (
          <li
            key={h.slug + h.text}
            style={{ paddingLeft: `${(h.level - 1) * 12 + 12}px` }}
          >
            <a
              href={`#${h.slug}`}
              className="text-sm text-ink/70 hover:text-teal transition-colors"
            >
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
