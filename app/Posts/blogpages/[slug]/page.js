import {getPostBySlug, getSortedPosts} from "../../posts";

export async function generateStaticParams() {
  const posts = getSortedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  return (
    <article className="post-article">
      <header className="post-header">
        <h1>{post.title}</h1>
        <p className="post-date">{post.date}</p>
      </header>
      <div
        className="post-content"
        dangerouslySetInnerHTML={{ __html: post.contentHtml }}
      />
    </article>
  );
}