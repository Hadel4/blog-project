/* eslint-disable no-undef */
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, vi, describe, it, expect } from "vitest";
import PostDetails from "../pages/PostDetails";

describe("PostDetails Page", () => {
  beforeEach(() => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve({
            id: 1,
            title: "Test Post",
            text: "This is a test post",
            tags: ["react"],
            status: "published",
          }),
      }),
    );
  });

  it("renders loading text", () => {
    global.fetch = vi.fn(() => new Promise(() => {}));

    render(
      <MemoryRouter>
        <PostDetails />
      </MemoryRouter>,
    );

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("renders fetched post details", async () => {
    render(
      <MemoryRouter>
        <PostDetails />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Test Post")).toBeInTheDocument();
    expect(screen.getByText("This is a test post")).toBeInTheDocument();
  });

  it("shows error when post is not found", async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: false,
        json: () => Promise.resolve({}),
      }),
    );

    render(
      <MemoryRouter>
        <PostDetails />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Post not found.")).toBeInTheDocument();
  });
});
