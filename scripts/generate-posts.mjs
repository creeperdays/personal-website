// Build-time generator: turns markdown posts into JSON modules so they are
// bundled into the Worker (workerd has no filesystem at runtime).
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { remark } from "remark";
import html from "remark-html";

const root = process.cwd();

const collections = [
  { markdownDir: "app/Posts/blog", outFile: "app/Posts/posts-data.json" },
  { markdownDir: "app/Projects/blog", outFile: "app/Projects/posts-data.json" },
];

for (const { markdownDir, outFile } of collections) {
  const postsDir = path.join(root, markdownDir);
  const outPath = path.join(root, outFile);

  const fileNames = fs.existsSync(postsDir)
    ? fs.readdirSync(postsDir).filter((name) => name.endsWith(".md"))
    : [];

  const posts = await Promise.all(
    fileNames.map(async (fileName) => {
      const slug = fileName.replace(/\.md$/, "");
      const raw = fs.readFileSync(path.join(postsDir, fileName), "utf8");
      const { data, content } = matter(raw);
      const processed = await remark().use(html).process(content);
      return {
        slug,
        title: data.title ?? slug,
        date: data.date ?? "",
        contentHtml: processed.toString(),
      };
    })
  );

  posts.sort((a, b) => (a.date < b.date ? 1 : -1));

  fs.writeFileSync(outPath, JSON.stringify(posts, null, 2) + "\n");
  console.log(`Generated ${outFile} (${posts.length} post${posts.length === 1 ? "" : "s"})`);
}
