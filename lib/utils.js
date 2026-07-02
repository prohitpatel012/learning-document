export function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Pulls "# Heading" and "## Subheading" lines out of markdown to build
// a table of contents. Returns [{ text, level, slug }]
export function extractHeadings(markdown = "") {
  const lines = markdown.split("\n");
  const headings = [];
  for (const line of lines) {
    const match = /^(#{1,3})\s+(.*)$/.exec(line.trim());
    if (match) {
      const level = match[1].length;
      const text = match[2].trim();
      headings.push({ text, level, slug: slugify(text) });
    }
  }
  return headings;
}

export function excerpt(markdown = "", length = 140) {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, "")
    .replace(/[#>*_`-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > length ? plain.slice(0, length) + "…" : plain;
}
