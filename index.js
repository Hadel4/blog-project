import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/auth.route.js";
import authorRoutes from "./routes/author.route.js";
import postsRoutes from "./routes/posts.route.js";
import tagsRoutes from "./routes/tags.route.js";
import adminRoutes from "./routes/admin.route.js";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors());

app.use("/auth", authRoutes);
app.use("/author", authorRoutes);
app.use("/posts", postsRoutes);
app.use("/tags", tagsRoutes);
app.use("/admin", adminRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
