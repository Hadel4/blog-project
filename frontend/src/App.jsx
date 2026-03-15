import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import Author from "./pages/Author";
import Posts from "./pages/Posts";
import PostDetails from "./pages/PostDetails";
import About from "./pages/About";
export default function App() {
  return (
    <div>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/posts" element={<Posts />} />
        <Route path="/posts/:id" element={<PostDetails />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/author" element={<Author />} />
      </Routes>
    </div>
  );
}
