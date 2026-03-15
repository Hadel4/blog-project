/* eslint-disable no-undef */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, it, expect, vi } from "vitest";
import Posts from "../pages/Posts";

describe("Posts Page", () => {
  beforeEach(() => {
    global.fetch = vi.fn((url) => ({
      json: async () => {
        if (String(url).includes("/tags/search")) {
          return [
            {
              id: 2,
              title: "Search Result",
              text: "Filtered post",
              tags: ["search"],
              author_username: "Author",
              published_at: "2024-01-02",
              status: "published",
            },
          ];
        }

        return [
          {
            id: 1,
            title: "Test Post",
            text: "This is a test post",
            tags: ["react"],
            author_username: "Admin",
            published_at: "2024-01-01",
            status: "published",
          },
        ];
      },
    }));
  });

  it("renders posts page header", async () => {
    render(
      <MemoryRouter>
        <Posts />
      </MemoryRouter>,
    );

    expect(await screen.findByText("All posts")).toBeInTheDocument();
  });

  it("renders search elements", async () => {
    render(
      <MemoryRouter>
        <Posts />
      </MemoryRouter>,
    );

    expect(
      await screen.findByPlaceholderText("Search tag"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Search" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "All" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Home" })).toBeInTheDocument();
  });

  it("renders fetched post", async () => {
    render(
      <MemoryRouter>
        <Posts />
      </MemoryRouter>,
    );

    expect(await screen.findByText("react")).toBeInTheDocument();
  });

  it("searches by tag and resets to all posts", async () => {
    render(
      <MemoryRouter>
        <Posts />
      </MemoryRouter>,
    );

    fireEvent.change(await screen.findByPlaceholderText("Search tag"), {
      target: { value: "#search" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        "http://localhost:3000/tags/search?q=search",
      );
    });

    fireEvent.change(screen.getByPlaceholderText("Search tag"), {
      target: { value: "   " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith("http://localhost:3000/posts");
    });
  });
});
