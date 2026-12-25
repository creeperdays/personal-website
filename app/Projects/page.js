import { getSortedPosts } from "./posts";
import Link from 'next/link';

function PostList() {
    const posts = getSortedPosts(); 

    return (
        <ul>
            {posts.map(({ slug, title, date }) => (
                <li key={slug}>
                    <Link href={`Projects/blogpages/${slug}`}>{title}</Link>
                    <small> — {date}</small>
                </li>
            ))}
        </ul>
    ); 
}


export default function Projects() {
    return (
        <div>
            <h1>My Projects</h1>
            <PostList/>
        </div>
    );
}