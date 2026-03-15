/* eslint-disable no-undef */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { beforeEach, describe, it, expect, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import Register from "../pages/Register";

describe("Register Component", () => {
  beforeEach(() => {
    global.fetch = vi.fn(() => ({
      json: () => ({
        token: "123",
        user: { role: "author" },
      }),
    }));
  });

  it("renders register page", () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>,
    );

    expect(screen.getByText("Create account")).toBeInTheDocument();
  });

  it("changes input values", () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>,
    );

    const email = screen.getByPlaceholderText("name@gmail.com");
    const username = screen.getByPlaceholderText("your name");
    const password = screen.getByPlaceholderText("••••••••");
    const role = screen.getByPlaceholderText("author or reader");

    fireEvent.change(email, {
      target: { value: "hadel@gmail.com" },
    });

    fireEvent.change(username, {
      target: { value: "Hadel" },
    });

    fireEvent.change(password, {
      target: { value: "123456" },
    });

    fireEvent.change(role, {
      target: { value: "author" },
    });

    expect(email.value).toBe("hadel@gmail.com");
    expect(username.value).toBe("Hadel");
    expect(password.value).toBe("123456");
    expect(role.value).toBe("author");
  });

  it("calls API when register button clicked", async () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByPlaceholderText("name@gmail.com"), {
      target: { value: "hadel@gmail.com" },
    });

    fireEvent.change(screen.getByPlaceholderText("your name"), {
      target: { value: "Hadel" },
    });

    fireEvent.change(screen.getByPlaceholderText("••••••••"), {
      target: { value: "123456" },
    });

    fireEvent.change(screen.getByPlaceholderText("author or reader"), {
      target: { value: "author" },
    });

    fireEvent.click(screen.getByText("Register"));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalled();
    });
  });

  it("shows error message when register fails", async () => {
    global.fetch = vi.fn(() => ({
      json: () => Promise.resolve({}),
    }));

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>,
    );

    fireEvent.click(screen.getByText("Register"));

    expect(await screen.findByText("Registration failed!")).toBeInTheDocument();
  });
});
