import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ResultScreen } from "./result-screen";

const base = {
  score: 13,
  total: 30,
  summary: null,
  summaryFallback: false,
  onRetry: () => {},
};

describe("ResultScreen", () => {
  it("shows the score in 'X / Y' format with 맞췄어요", () => {
    render(<ResultScreen {...base} score={13} total={30} />);
    expect(screen.getByText("13 / 30")).toBeInTheDocument();
    expect(screen.getByText("맞췄어요")).toBeInTheDocument();
  });

  it("shows 'AI가 평가 중…' while summary is null", () => {
    render(<ResultScreen {...base} summary={null} />);
    expect(screen.getByText(/AI가 평가 중/)).toBeInTheDocument();
  });

  it("shows the summary text once it arrives", () => {
    render(<ResultScreen {...base} summary="라면 끓이는 게 빠르겠어요." />);
    expect(screen.getByText("라면 끓이는 게 빠르겠어요.")).toBeInTheDocument();
  });

  it("shows the spec fallback text in italic-muted style when summaryFallback=true", () => {
    render(
      <ResultScreen
        {...base}
        summary="AI가 잠시 입을 그쳐서…"
        summaryFallback={true}
      />,
    );
    const el = screen.getByText("AI가 잠시 입을 그쳐서…");
    expect(el).toBeInTheDocument();
    expect(el.className).toMatch(/italic/);
  });

  it("renders only one action button — 다시 풀기", () => {
    render(<ResultScreen {...base} summary="x" />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(1);
    expect(buttons[0]).toHaveTextContent("다시 풀기");
  });

  it("calls onRetry when 다시 풀기 is clicked", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    render(<ResultScreen {...base} summary="x" onRetry={onRetry} />);
    await user.click(screen.getByRole("button", { name: "다시 풀기" }));
    expect(onRetry).toHaveBeenCalled();
  });
});
