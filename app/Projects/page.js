import { getSortedPosts } from "./posts";
import Link from 'next/link';

function PostList() {
    const posts = getSortedPosts(); 

    return (
        <ul className="post-list">
            {posts.map(({ slug, title, date }) => (
                <li key={slug} className="post-item">
                    <Link href={`/Projects/blogpages/${slug}`} className="post-link">
                        {title}
                    </Link>
                    <small className="post-date">{date}</small>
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