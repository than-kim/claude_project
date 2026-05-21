import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "next-themes";
import { DarkModeToggle } from "./dark-mode-toggle";

function renderWithTheme() {
  return render(
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <DarkModeToggle />
    </ThemeProvider>,
  );
}

describe("DarkModeToggle", () => {
  beforeEach(() => {
    document.documentElement.classList.remove("dark", "light");
    window.localStorage.clear();
  });

  it("renders a toggle button", () => {
    renderWithTheme();
    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("toggles the 'dark' class on <html> when clicked", async () => {
    const user = userEvent.setup();
    renderWithTheme();
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    await act(async () => {
      await user.click(screen.getByRole("button"));
    });
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("toggles back to light on second click", async () => {
    const user = userEvent.setup();
    renderWithTheme();
    await act(async () => {
      await user.click(screen.getByRole("button"));
    });
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    await act(async () => {
      await user.click(screen.getByRole("button"));
    });
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
