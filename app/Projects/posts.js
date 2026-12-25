import { notFound } from "next/navigation";
import postsData from "./posts-data.json";

export function getSortedPosts() {
    return postsData
        .map(({ slug, title, date }) => ({ slug, title, date }))
        .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export async function getPostBySlug(slug) {
    const post = postsData.find((p) => p.slug === slug);
    if (!post) notFound();
    return post;
}
