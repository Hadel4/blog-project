/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../css/Admin.css";

export default function Admin() {
  const navigate = useNavigate();
  const [admin, setAdmin] = useState(null);
  const [authors, setAuthors] = useState([]);
  const [readers, setReaders] = useState([]);
  const [posts, setPosts] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [tagPostId, setTagPostId] = useState("");
  const [tagName, setTagName] = useState("");

  async function loadProfile() {
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:3000/admin/profile", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();

    if (!res.ok) {
      setError("Could not load profile.");
      return;
    }

    setAdmin(data);
  }

  async function loadUsers() {
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:3000/admin/users", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();

    if (!res.ok) {
      setError("Could not load users.");
      return;
    }

    setAuthors(data.authors);
    setReaders(data.readers);
  }

  async function loadPosts() {
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:3000/posts/posts", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();

    if (!res.ok) {
      setError("Could not load posts.");
      return;
    }

    setPosts(data);
  }

  async function loadTags() {
    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:3000/tags/tags", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();

    if (!res.ok) {
      setError("Could not load tags.");
      return;
    }

    setTags(data);
  }

  async function refreshAll() {
    setLoading(true);
    await loadProfile();
    await loadUsers();
    await loadPosts();
    await loadTags();
    setLoading(false);
  }

  useEffect(() => {
    refreshAll();

    const interval = setInterval(() => {
      refreshAll();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  async function handleDeleteUser(user) {
    if (!user?.id) {
      setError("User ID is missing.");
      return;
    }

    const ok = window.confirm("Delete user?");
    if (!ok) return;

    const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:3000/admin/users/${user.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      setError("Delete failed.");
      return;
    }

    await refreshAll();
  }

  async function handleDeletePost(post) {
    if (!post?.id) {
      setError("Post ID is missing.");
      return;
    }

    const ok = window.confirm("Delete post?");
    if (!ok) return;

    const token = localStorage.getItem("token");
    const res = await fetch(`http://localhost:3000/posts/posts/${post.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      setError("Delete failed.");
      return;
    }

    await refreshAll();
  }

  async function handleDeleteTag(tag) {
    if (!tag?.post_id || !tag?.tag_name) {
      setError("Tag data is missing.");
      return;
    }

    const ok = window.confirm("Delete tag?");
    if (!ok) return;

    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:3000/tags", {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ postId: tag.post_id, tagName: tag.tag_name }),
    });

    if (!res.ok) {
      setError("Delete failed.");
      return;
    }

    await refreshAll();
  }

  async function handleAddTag(e) {
    e.preventDefault();
    setError("");

    const cleanTag = tagName.trim();
    if (!cleanTag) {
      setError("Please enter a tag.");
      return;
    }

    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:3000/tags/tags", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        postId: Number(tagPostId),
        tagName: cleanTag,
      }),
    });

    if (!res.ok) {
      setError("Failed to create tag.");
      return;
    }

    setTagPostId("");
    setTagName("");
    await refreshAll();
  }

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div className="admin-intro">
          <p className="admin-eyebrow">Admin</p>
          <h1>User management</h1>
          <p className="admin-sub">
            Manage authors and readers separately. Actions are protected.
          </p>
          {admin && (
            <div className="admin-profile-card">
              <span className="admin-profile-name">
                Welcome back {admin.username}
              </span>
              <span className="admin-profile-email">{admin.email}</span>
            </div>
          )}
        </div>
        <div className="admin-actions">
          <button className="admin-refresh" onClick={() => navigate("/")}>
            Home
          </button>
          <button className="admin-refresh" onClick={() => navigate("/posts")}>
            Posts
          </button>
        </div>
      </header>

      {error && <p className="admin-error">{error}</p>}
      {loading && <p className="admin-loading">Loading data ...</p>}

      <section className="admin-section">
        <div className="admin-section-head">
          <h2>Authors</h2>
          <span>{authors.length} users</span>
        </div>
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Posts</th>
                <th>Tags</th>
                <th>Last login</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {authors.length === 0 ? (
                <tr>
                  <td colSpan="7" className="admin-empty">
                    No authors found.
                  </td>
                </tr>
              ) : (
                authors.map((user) => (
                  <tr key={`${user.id}`}>
                    <td>{user.id}</td>
                    <td>{user.username || "—"}</td>
                    <td>{user.email || "—"}</td>
                    <td>{user.posts_count ?? "0"}</td>
                    <td>{user.tags_count ?? "0"}</td>
                    <td>{user.last_seen || "Never"}</td>
                    <td>
                      <button
                        className="admin-delete"
                        onClick={() => handleDeleteUser(user)}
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

      <section className="admin-section">
        <div className="admin-section-head">
          <h2>Readers</h2>
          <span>{readers.length} users</span>
        </div>
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Last login</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {readers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="admin-empty">
                    No readers found.
                  </td>
                </tr>
              ) : (
                readers.map((user) => (
                  <tr key={`${user.id}`}>
                    <td>{user.id}</td>
                    <td>{user.username || "—"}</td>
                    <td>{user.email || "—"}</td>
                    <td>{user.last_seen || "Never"}</td>
                    <td>
                      <button
                        className="admin-delete"
                        onClick={() => handleDeleteUser(user)}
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

      <section className="admin-section">
        <div className="admin-section-head">
          <h2>Posts</h2>
          <span>{posts.length} Posts</span>
        </div>
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Status</th>
                <th>Author</th>
                <th>Tags</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {posts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="admin-empty">
                    No posts found.
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr key={post.id}>
                    <td>{post.id}</td>
                    <td>{post.title || "—"}</td>
                    <td>{post.status || "—"}</td>
                    <td>{post.author_username || post.author_email || "—"}</td>
                    <td className="admin-tags">
                      {post.tags && post.tags.length > 0
                        ? post.tags.join(", ")
                        : "—"}
                    </td>
                    <td>
                      {post.created_at
                        ? new Date(post.created_at).toLocaleString()
                        : "—"}
                    </td>
                    <td>
                      <button
                        className="admin-delete"
                        onClick={() => handleDeletePost(post)}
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

      <section className="admin-section">
        <div className="admin-section-head">
          <h2>Tags</h2>
          <span>{tags.length} Tags</span>
        </div>
        <form className="admin-form" onSubmit={handleAddTag}>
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
          <button className="admin-refresh" type="submit">
            Add tag
          </button>
        </form>
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Tag</th>
                <th>Post</th>
                <th>Author</th>
                <th>Created</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {tags.length === 0 ? (
                <tr>
                  <td colSpan="6" className="admin-empty">
                    No tags found.
                  </td>
                </tr>
              ) : (
                tags.map((tag) => (
                  <tr key={tag.id}>
                    <td>{tag.id}</td>
                    <td>{tag.tag_name || "—"}</td>
                    <td>{tag.post_title || "—"}</td>
                    <td>{tag.author_username || "—"}</td>
                    <td>
                      {tag.created_at
                        ? new Date(tag.created_at).toLocaleString()
                        : "—"}
                    </td>
                    <td>
                      <button
                        className="admin-delete"
                        onClick={() => handleDeleteTag(tag)}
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
    </div>
  );
}
