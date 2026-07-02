# Docs — a minimal documentation workspace

Next.js (App Router) + MongoDB. Write articles in markdown, get headers,
subheaders, and syntax-highlighted, copy-able code blocks for free. Sidebar
lists everything you've written; the main pane renders it.

## Setup

Requires **Node.js 20.9+** (Next.js 16's minimum).

```bash
npm install
cp .env.local.example .env.local
# edit .env.local with your MongoDB connection string
npm run dev
```

Open http://localhost:3000. If you don't have MongoDB running locally,
the fastest option is a free MongoDB Atlas cluster — create one, grab the
connection string, and paste it into `MONGODB_URI` in `.env.local`.

No manual database setup is needed — the `articles` collection is created
automatically on your first save.

## How it's structured

- `app/page.js` — home page, lists all articles
- `app/article/[slug]/page.js` — renders one article, its table of contents,
  and (if it belongs to a course) a breadcrumb + prev/next navigation
- `app/editor/page.js` / `app/editor/[id]/page.js` — write / edit, split-pane
  markdown editor with live preview and a course picker
- `app/api/articles/` — REST API for articles (list/search, get, create,
  update, delete, reorder)
- `app/api/courses/` — REST API for courses (list with nested ordered
  articles, create, rename, delete)
- `components/Sidebar.js` — left nav: courses as collapsible, ordered
  groups, standalone articles below, search, "+ Article" / "+ Course"
- `components/MarkdownRenderer.js` — markdown → HTML with syntax
  highlighting and a copy button on every code block
- `lib/mongodb.js` — pooled MongoDB client

## Courses (grouping articles in order)

A **course** is just a named, ordered container for articles — use it for
anything that reads best in sequence (a tutorial series, an onboarding
guide, a multi-part reference).

- Click **+ Course** in the sidebar to create one.
- When writing or editing an article, pick a course from the dropdown next
  to the title (or "+ New course…" to create one on the fly).
- Hover an article in the sidebar to reveal ↑ / ↓ buttons — these swap its
  position with its neighbor within the same course.
- Articles with no course sit in the **Standalone** section beneath your
  courses.
- Deleting a course doesn't delete its articles — they just become
  standalone.

Each article stores `courseId` (or `null`) and a numeric `order` field in
MongoDB; reordering swaps `order` values between two neighbors rather than
rewriting the whole list, so it stays cheap as a course grows.

## Writing an article

Standard markdown:

```
# Header
## Subheader
### Smaller subheader

Regular paragraph text.

​```js
const x = "this gets syntax highlighted";
​```
```

## Ideas to extend this

- **Auth** — gate the editor behind login (e.g. NextAuth) so only you can
  write, while articles stay public to read.
- **Draft vs published** — the `published` field already exists on each
  article; add a toggle in the editor and filter drafts out of the public
  list.
- **Drag-and-drop reordering** — the ↑/↓ buttons work well for short lists;
  swap them for a drag handle (e.g. `@dnd-kit/sortable`) once a course gets
  long.
- **Versioning** — store previous revisions on save so you can roll back.
- **Full-text search** — MongoDB Atlas Search (or a `$text` index) instead
  of the current regex title/tag search, for searching inside content too.
- **Course landing pages** — a `/course/[slug]` page listing every article
  in the course with progress/checkmarks, like a syllabus.
- **Image uploads** — drag-and-drop images into the editor, stored in S3 or
  MongoDB GridFS, inserted as markdown image links.
- **Keyboard shortcuts** — Cmd+B/I for bold/italic, Cmd+K to insert a code
  block, Cmd+S to save.
- **Autosave** — save drafts to localStorage or the DB every few seconds so
  nothing is lost.
- **Export** — export an article to PDF or a standalone `.md` file.

## A note on versions

`package.json` pins dependencies with `^` (caret) ranges rather than exact
versions, so `npm install` always resolves the latest compatible patch —
useful since Next.js, React, and the MongoDB driver all ship frequent
patch releases. If you ever hit a version-related install error, running
`npm install` again (or deleting `package-lock.json` and reinstalling)
will re-resolve against whatever's currently published.
