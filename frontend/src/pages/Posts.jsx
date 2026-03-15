/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../css/Posts.css";

export default function Posts() {
  const PREVIEW_LENGTH = 90;
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  async function loadAll() {
    const res = await fetch("http://localhost:3000/posts");
    const data = await res.json();
    setPosts(data);
  }

  async function search() {
    let query = searchQuery;
    query = query.replace("#", "");
    query = query.trim();

    if (query === "") {
      loadAll();
      return;
    }
    const res = await fetch(
      `http://localhost:3000/tags/search?q=${encodeURIComponent(query)}`,
    );
    const data = await res.json();
    setPosts(data);
  }

  useEffect(() => {
    loadAll();
  }, []);

  return (
    <div className="posts-page">
      <header className="posts-header">
        <div>
          <p className="posts-eyebrow">Posts</p>
          <h1>All posts</h1>
          <p className="posts-sub">Search by tag or browse all posts.</p>
        </div>
        <div className="posts-search">
          <input
            type="text"
            placeholder="Search tag"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                search();
              }
            }}
          />
          <button className="posts-btn" type="button" onClick={search}>
            Search
          </button>
          <button className="posts-btn ghost" type="button" onClick={loadAll}>
            All
          </button>
          <button
            className="posts-btn ghost"
            type="button"
            onClick={() => navigate("/")}
          >
            Home
          </button>
        </div>
      </header>

      <section className="posts-grid">
        {posts.length === 0 ? (
          <div className="posts-empty">No posts.</div>
        ) : (
          posts.map((post) => {
            const authorName = post.author_username || "Unknown";
            const previewText =
              post.text.length > PREVIEW_LENGTH
                ? `${post.text.slice(0, PREVIEW_LENGTH)}...`
                : post.text;

            return (
              <article
                className="post-card clickable"
                key={post.id}
                onClick={() => navigate(`/posts/${post.id}`)}
              >
                {post.image_url && (
                  <div className="post-image-wrap">
                    <img
                      className="post-image"
                      src={post.image_url}
                      alt={`Image for ${post.title || "post"}`}
                      loading="lazy"
                    />
                  </div>
                )}
                <div className="post-meta">
                  <span>{post.status || "published"}</span>
                  <span>
                    {post.published_at
                      ? new Date(post.published_at).toLocaleDateString()
                      : ""}
                  </span>
                </div>
                <h2>{post.title}</h2>
                <p className="post-text">{previewText}</p>
                {post.tags && post.tags.length > 0 && (
                  <div className="post-tags">
                    {post.tags.map((tag) => (
                      <span className="post-tag" key={`${tag}`}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
                <p className="post-author">By: {authorName}</p>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}
