/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import "../css/Author.css";

export default function Author() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const [author, setAuthor] = useState(null);
  const [posts, setPosts] = useState([]);
  const [tags, setTags] = useState([]);
  const [message, setMessage] = useState("");

  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [tagPostId, setTagPostId] = useState("");
  const [tagName, setTagName] = useState("");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (role !== "author") {
    return <Navigate to={role === "admin" ? "/admin" : "/"} replace />;
  }

  async function loadPosts() {
    const res = await fetch("http://localhost:3000/posts/posts", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setPosts(data);
  }

  async function loadProfile() {
    const res = await fetch("http://localhost:3000/author/profile", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    setAuthor(data);
    return data.id;
  }

  async function loadTags(id) {
    if (!id) return;

    const res = await fetch("http://localhost:3000/posts");
    const data = await res.json();
    const list = [];

    for (const post of data) {
      if (post.author_id === id && post.tags) {
        for (const t of post.tags) {
          if (t && !list.includes(t)) list.push(t);
        }
      }
    }

    setTags(list);
  }

  async function refreshAll() {
    const id = await loadProfile();
    await loadPosts();
    await loadTags(id);
  }

  async function handleAddPost(e) {
    e.preventDefault();
    setMessage("");

    const res = await fetch("http://localhost:3000/posts/posts", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title, text, imageUrl }),
    });

    if (!res.ok) {
      setMessage("Could not save post.");
      return;
    }

    setTitle("");
    setText("");
    setImageUrl("");
    await refreshAll();
  }

  async function handleAddTag(e) {
    e.preventDefault();
    setMessage("");

    const cleanTag = tagName.trim();
    if (!cleanTag) {
      setMessage("Please enter a tag.");
      return;
    }

    const res = await fetch("http://localhost:3000/tags/tags", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ postId: Number(tagPostId), tagName: cleanTag }),
    });

    if (!res.ok) {
      setMessage("Could not save tag.");
      return;
    }

    setTagPostId("");
    setTagName("");
    await refreshAll();
  }

  async function handleDeleteTag() {
    setMessage("");

    const res = await fetch("http://localhost:3000/tags", {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ postId: tagPostId, tagName }),
    });

    if (!res.ok) {
      setMessage("Could not delete tag.");
      return;
    }

    setTagPostId("");
    setTagName("");
    await refreshAll();
  }

  async function handleDeletePost(postId) {
    const ok = window.confirm("Delete post?");
    if (!ok) return;

    await fetch(`http://localhost:3000/posts/posts/${postId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    await refreshAll();
  }

  async function handlePublish(postId) {
    await fetch(`http://localhost:3000/posts/posts/${postId}/publish`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    await refreshAll();
  }

  async function handleDraft(postId) {
    await fetch(`http://localhost:3000/posts/posts/${postId}/draft`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    await refreshAll();
  }

  useEffect(() => {
    refreshAll();
  }, []);

  useEffect(() => {
    const handleFocus = () => {
      refreshAll();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  return (
    <div className="author-page">
      <header className="author-header">
        <div className="author-intro">
          <p className="author-eyebrow">Author</p>
          <h1>My posts</h1>
          <p className="author-sub">Manage your posts and tags here.</p>
          {author && (
            <div className="author-profile-card">
              <span className="author-profile-name">
                Welcome Back {author.username}
              </span>
              <span className="author-profile-email">{author.email}</span>
            </div>
          )}
        </div>
        <div className="author-actions">
          <button className="author-refresh" onClick={() => navigate("/")}>
            Home
          </button>
          <button className="author-refresh" onClick={() => navigate("/posts")}>
            Posts
          </button>
        </div>
      </header>

      <section className="author-section">
        <div className="author-section-head">
          <h2>New post</h2>
        </div>
        <form className="author-form" onSubmit={handleAddPost}>
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <input
            type="text"
            placeholder="Content"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <input
            type="url"
            placeholder="Image URL (optional)"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
          <button className="author-refresh" type="submit">
            Save
          </button>
        </form>
        {message && <p className="auth-message">{message}</p>}
      </section>

      <section className="author-section">
        <div className="author-section-head">
          <h2>My posts</h2>
          <span>{posts.length} Posts</span>
        </div>
        <div className="author-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Status</th>
                <th>Created</th>
                <th>Published</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {posts.length === 0 ? (
                <tr>
                  <td colSpan="6" className="author-empty">
                    No posts.
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post.id}>
                    <td>{post.id}</td>
                    <td>{post.title || "—"}</td>
                    <td>{post.status || "—"}</td>
                    <td>
                      {post.created_at
                        ? new Date(post.created_at).toLocaleString()
                        : "—"}
                    </td>
                    <td>
                      {post.published_at
                        ? new Date(post.published_at).toLocaleString()
                        : "—"}
                    </td>
                    <td className="author-actions">
                      <button
                        className="author-action"
                        onClick={() => handlePublish(post.id)}
                      >
                        Publish
                      </button>
                      <button
                        className="author-action"
                        onClick={() => handleDraft(post.id)}
                      >
                        Draft
                      </button>
                      <button
                        className="author-action danger"
                        onClick={() => handleDeletePost(post.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="author-section">
        <div className="author-section-head">
          <h2>Tag</h2>
        </div>
        <form className="author-form" onSubmit={handleAddTag}>
          <input
            type="number"
            placeholder="Post ID"
            value={tagPostId}
            onChange={(e) => setTagPostId(e.target.value)}
          />
          <input
            type="text"
            placeholder="Tag"
            value={tagName}
            onChange={(e) => setTagName(e.target.value)}
          />
          <button className="author-refresh" type="submit">
            Save tag
          </button>
          <button
            className="author-refresh"
            type="button"
            onClick={handleDeleteTag}
          >
            Delete tag
          </button>
        </form>
        {message && <p className="auth-message">{message}</p>}
      </section>

      <section className="author-section">
        <div className="author-section-head">
          <h2>My tags</h2>
          <span>{tags.length} Tags</span>
        </div>
        <div className="author-tags">
          {tags.length === 0 ? (
            <span className="author-empty">No tags.</span>
          ) : (
            tags.map((tag) => (
              <span className="author-tag" key={`${tag}`}>
                {tag}
              </span>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
