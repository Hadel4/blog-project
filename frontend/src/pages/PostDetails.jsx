/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../css/PostDetails.css";

export default function PostDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadPost() {
    setLoading(true);
    setError("");

    const res = await fetch(`http://localhost:3000/posts/${id}`);
    if (!res.ok) {
      setError("Post not found.");
      setLoading(false);
      return;
    }

    const data = await res.json();
    setPost(data);
    setLoading(false);
  }

  useEffect(() => {
    loadPost();
  }, []);

  return (
    <div className="post-details-page">
      <button className="post-details-back" onClick={() => navigate("/posts")}>
        Back
      </button>

      {loading && <p className="post-details-info">Loading...</p>}
      {error && <p className="post-details-error">{error}</p>}

      {!loading && !error && post && (
        <article className="post-details-card">
          <div className="post-details-meta">
            <span>{post.status || "published"}</span>
            <span>
              {post.published_at
                ? new Date(post.published_at).toLocaleDateString()
                : ""}
            </span>
          </div>
          {post.image_url && (
            <div className="post-details-image-wrap">
              <img
                className="post-details-image"
                src={post.image_url}
                alt={`Image for ${post.title || "post"}`}
              />
            </div>
          )}
          <h1>{post.title}</h1>
          <p className="post-details-text">{post.text}</p>
          {post.tags && post.tags.length > 0 && (
            <div className="post-details-tags">
              {post.tags.map((tag) => (
                <span className="post-details-tag" key={`${tag}`}>
                  {tag}
                </span>
              ))}
            </div>
          )}
        </article>
      )}
    </div>
  );
}
