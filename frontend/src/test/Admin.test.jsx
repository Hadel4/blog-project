/* eslint-disable no-undef */
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Admin from "../pages/Admin";

describe("Admin Component", () => {
  beforeEach(() => {
    vi.restoreAllMocks();

    vi.spyOn(window.localStorage, "getItem").mockImplementation((key) => {
      if (key === "token") return "token";
      return null;
    });

    vi.spyOn(window, "confirm").mockReturnValue(true);

    global.fetch = vi.fn((url, options) => {
      if (url === "http://localhost:3000/admin/profile") {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              id: 1,
              username: "Admin",
              email: "admin@test.com",
              role: "admin",
            }),
        });
      }

      if (url === "http://localhost:3000/admin/users") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ authors: [], readers: [] }),
        });
      }

      if (url === "http://localhost:3000/posts/posts") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([]),
        });
      }

      if (url === "http://localhost:3000/tags/tags" && options?.method === "POST") {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({}),
        });
      }

      if (url === "http://localhost:3000/tags/tags") {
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

  it("shows the admin sections", async () => {
    render(
      <MemoryRouter>
        <Admin />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "Authors" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Readers" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Posts" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tags" })).toBeInTheDocument();
  });

  it("shows empty messages", async () => {
    render(
      <MemoryRouter>
        <Admin />
      </MemoryRouter>,
    );

    expect(await screen.findByText("No authors found.")).toBeInTheDocument();
    expect(screen.getByText("No readers found.")).toBeInTheDocument();
    expect(screen.getByText("No posts found.")).toBeInTheDocument();
    expect(screen.getByText("No tags found.")).toBeInTheDocument();
  });

  it("adds a tag", async () => {
    render(
      <MemoryRouter>
        <Admin />
      </MemoryRouter>,
    );

    fireEvent.change(await screen.findByPlaceholderText("Post ID"), {
      target: { value: "1" },
    });

    fireEvent.change(screen.getByPlaceholderText("Tag"), {
      target: { value: "react" },
    });

    fireEvent.click(screen.getByText("Add tag"));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/tags/tags",
        expect.objectContaining({
          method: "POST",
        }),
      );
    });
  });

  it("renders loaded data and deletes entries", async () => {
    global.fetch = vi.fn((url, options) => {
      if (url === "http://localhost:3000/admin/profile") {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              id: 1,
              username: "Admin",
              email: "admin@test.com",
              role: "admin",
            }),
        });
      }

      if (url === "http://localhost:3000/admin/users" && !options?.method) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve({
              authors: [
                {
                  id: 2,
                  username: "Alice",
                  email: "alice@test.com",
                  posts_count: 3,
                  tags_count: 2,
                  last_seen: "Today",
                },
              ],
              readers: [
                {
                  id: 3,
                  username: "Bob",
                  email: "bob@test.com",
                  last_seen: "Today",
                },
              ],
            }),
        });
      }

      if (url === "http://localhost:3000/posts/posts" && !options?.method) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve([
              {
                id: 5,
                title: "Admin Post",
                status: "draft",
                author_username: "Alice",
                tags: ["react"],
                created_at: "2024-01-01",
              },
            ]),
        });
      }

      if (url === "http://localhost:3000/tags/tags" && !options?.method) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve([
              {
                id: 7,
                tag_name: "react",
                post_id: 5,
                post_title: "Admin Post",
                author_username: "Alice",
                created_at: "2024-01-01",
              },
            ]),
        });
      }

      if (String(url).includes("http://localhost:3000/admin/users/")) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      }

      if (String(url).includes("http://localhost:3000/posts/posts/")) {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      }

      if (url === "http://localhost:3000/tags" && options?.method === "DELETE") {
        return Promise.resolve({ ok: true, json: () => Promise.resolve({}) });
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
      });
    });

    render(
      <MemoryRouter>
        <Admin />
      </MemoryRouter>,
    );

    expect(await screen.findByText("alice@test.com")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getAllByText("react")[0]).toBeInTheDocument();

    const authorRow = screen.getByText("alice@test.com").closest("tr");
    const postRow = screen.getAllByText("Admin Post")[0].closest("tr");
    const tagRow = screen.getAllByText("react")[1].closest("tr");

    fireEvent.click(within(authorRow).getByRole("button", { name: "Delete" }));
    fireEvent.click(within(postRow).getByRole("button", { name: "Delete" }));
    fireEvent.click(within(tagRow).getByRole("button", { name: "Delete" }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/admin/users/2",
        expect.objectContaining({ method: "DELETE" }),
      );
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/posts/posts/5",
        expect.objectContaining({ method: "DELETE" }),
      );
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/tags",
        expect.objectContaining({ method: "DELETE" }),
      );
    });
  });
});
