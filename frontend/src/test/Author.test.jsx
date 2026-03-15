/* eslint-disable no-undef */
import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Author from "../pages/Author";

describe("Author Page", () => {
  beforeEach(() => {
    vi.restoreAllMocks();

    vi.spyOn(window.localStorage, "getItem").mockImplementation((key) => {
      if (key === "token") return "token";
      if (key === "role") return "author";
      return null;
    });

    global.fetch = vi.fn((url) => {
      if (url === "http://localhost:3000/author/profile") {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              id: 1,
              username: "Author",
              email: "author@test.com",
            }),
        });
      }

      if (url === "http://localhost:3000/posts/posts") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([]),
        });
      }

      if (url === "http://localhost:3000/posts") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([]),
        });
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
      });
    });
  });

  it("renders author page title", async () => {
    render(
      <MemoryRouter>
        <Author />
      </MemoryRouter>,
    );

    expect((await screen.findAllByText("My posts"))[0]).toBeInTheDocument();
  });

  it("renders new post form", async () => {
    render(
      <MemoryRouter>
        <Author />
      </MemoryRouter>,
    );

    expect(await screen.findByPlaceholderText("Title")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Content")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Image URL (optional)"),
    ).toBeInTheDocument();
    expect(screen.getByText("Save")).toBeInTheDocument();
  });

  it("redirects admin away from author page", () => {
    window.localStorage.getItem.mockImplementation((key) => {
      if (key === "token") return "token";
      if (key === "role") return "admin";
      return null;
    });

    render(
      <MemoryRouter initialEntries={["/author"]}>
        <Routes>
          <Route path="/author" element={<Author />} />
          <Route path="/admin" element={<div>Admin page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Admin page")).toBeInTheDocument();
    expect(screen.queryByText("My posts")).not.toBeInTheDocument();
  });

  it("redirects guests to login", () => {
    window.localStorage.getItem.mockImplementation(() => null);

    render(
      <MemoryRouter initialEntries={["/author"]}>
        <Routes>
          <Route path="/author" element={<Author />} />
          <Route path="/login" element={<div>Login page</div>} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("Login page")).toBeInTheDocument();
  });

  it("renders loaded data and handles author actions", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);

    global.fetch = vi.fn((url, options) => {
      if (url === "http://localhost:3000/author/profile") {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              id: 1,
              username: "Author",
              email: "author@test.com",
            }),
        });
      }

      if (url === "http://localhost:3000/posts/posts" && !options?.method) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve([
              {
                id: 10,
                title: "My Draft",
                status: "draft",
                created_at: "2024-01-01",
                published_at: "2024-01-02",
              },
            ]),
        });
      }

      if (url === "http://localhost:3000/posts" && !options?.method) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve([
              {
                id: 10,
                author_id: 1,
                tags: ["react", "vite"],
              },
            ]),
        });
      }

      if (String(url).includes("/publish")) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      }

      if (String(url).includes("/draft")) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      }

      if (String(url).includes("http://localhost:3000/posts/posts/")) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      }

      if (
        url === "http://localhost:3000/tags" &&
        options?.method === "DELETE"
      ) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
      });
    });

    render(
      <MemoryRouter>
        <Author />
      </MemoryRouter>,
    );

    expect(await screen.findByText(/Welcome Back/i)).toBeInTheDocument();
    expect(screen.getByText("react")).toBeInTheDocument();
    expect(screen.getByText("vite")).toBeInTheDocument();

    const row = screen.getByText("My Draft").closest("tr");

    fireEvent.click(within(row).getByRole("button", { name: "Publish" }));
    fireEvent.click(within(row).getByRole("button", { name: "Draft" }));
    fireEvent.click(within(row).getByRole("button", { name: "Delete" }));

    fireEvent.change(screen.getByPlaceholderText("Post ID"), {
      target: { value: "10" },
    });
    fireEvent.change(screen.getByPlaceholderText("Tag"), {
      target: { value: "react" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Delete tag" }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/posts/posts/10/publish",
        expect.objectContaining({ method: "PATCH" }),
      );
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/posts/posts/10/draft",
        expect.objectContaining({ method: "PATCH" }),
      );
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/posts/posts/10",
        expect.objectContaining({ method: "DELETE" }),
      );
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/tags",
        expect.objectContaining({ method: "DELETE" }),
      );
    });
  });

  it("shows validation message for empty tag", async () => {
    render(
      <MemoryRouter>
        <Author />
      </MemoryRouter>,
    );

    fireEvent.click(await screen.findByRole("button", { name: "Save tag" }));

    expect((await screen.findAllByText("Please enter a tag.")).length).toBe(2);
  });
});
