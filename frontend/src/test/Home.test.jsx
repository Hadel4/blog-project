import { render, screen } from "@testing-library/react";
import { beforeEach, describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import Home from "../pages/Home";

describe("Home Page", () => {
  beforeEach(() => {
    vi.spyOn(window.localStorage, "getItem").mockImplementation(() => null);
    document.body.innerHTML = "";
  });

  it("renders navigation buttons", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(screen.getAllByText("New")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Topics")[0]).toBeInTheDocument();
    expect(screen.getAllByText("About us")[0]).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Login" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Register" }),
    ).toBeInTheDocument();
  });

  it("shows author access button for authors", () => {
    window.localStorage.getItem.mockImplementation((key) => {
      if (key === "token") return "token";
      if (key === "role") return "author";
      return null;
    });

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("button", { name: "Author page" }),
    ).toBeInTheDocument();
  });

  it("shows admin access button for admins", () => {
    window.localStorage.getItem.mockImplementation((key) => {
      if (key === "token") return "token";
      if (key === "role") return "admin";
      return null;
    });

    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("button", { name: "Admin page" }),
    ).toBeInTheDocument();
  });

  it("renders hero section", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(screen.getAllByText("Our Blog")[0]).toBeInTheDocument();
    expect(screen.getAllByText("View posts")[0]).toBeInTheDocument();
  });

  it("renders topic cards", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(screen.getByText("Productivity")).toBeInTheDocument();
    expect(screen.getAllByText("Community")[0]).toBeInTheDocument();
  });

  it("renders standard footer navigation", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
    );

    expect(screen.getByText("InkNest")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Posts" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Register" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Facebook" })).toBeInTheDocument();
    expect(screen.getByText(/All rights reserved/)).toBeInTheDocument();
  });
});
