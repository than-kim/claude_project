import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StartScreen } from "./start-screen";

describe("StartScreen", () => {
  it("shows three tone options", () => {
    render(<StartScreen tone={null} onSelectTone={() => {}} onStart={() => {}} />);
    expect(screen.getByText("약함")).toBeInTheDocument();
    expect(screen.getByText("중간")).toBeInTheDocument();
    expect(screen.getByText("강함")).toBeInTheDocument();
  });

  it("disables start button when no tone selected", () => {
    render(<StartScreen tone={null} onSelectTone={() => {}} onStart={() => {}} />);
    expect(screen.getByRole("button", { name: "시작" })).toBeDisabled();
  });

  it("calls onSelectTone with 'medium' when 중간 is clicked", async () => {
    const user = userEvent.setup();
    const onSelectTone = vi.fn();
    render(<StartScreen tone={null} onSelectTone={onSelectTone} onStart={() => {}} />);
    await user.click(screen.getByRole("button", { name: /중간/ }));
    expect(onSelectTone).toHaveBeenCalledWith("medium");
  });

  it("marks selected tone with aria-pressed and enables start button", () => {
    render(<StartScreen tone="medium" onSelectTone={() => {}} onStart={() => {}} />);
    const mediumButton = screen.getByRole("button", { name: /중간/ });
    expect(mediumButton).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "시작" })).not.toBeDisabled();
  });

  it("calls onStart when 시작 is clicked after tone selected", async () => {
    const user = userEvent.setup();
    const onStart = vi.fn();
    render(<StartScreen tone="medium" onSelectTone={() => {}} onStart={onStart} />);
    await user.click(screen.getByRole("button", { name: "시작" }));
    expect(onStart).toHaveBeenCalled();
  });
});
