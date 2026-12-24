import { getSortedPosts } from "./posts";
import Link from 'next/link';

function PostList() {
    const posts = getSortedPosts(); 

    return (
        <ul>
            {posts.map(({ slug, title, date }) => (
                <li key={slug}>
                    <Link href={`Posts/blogpages/${slug}`}>{title}</Link>
                    <small> — {date}</small>
                </li>
            ))}
        </ul>
    ); 
}







export default function Posts() {
    return (
        <div>
            <h1>Posts</h1>
            <PostList/>
        </div>
    );
}