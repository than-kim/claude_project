import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QuizScreen } from "./quiz-screen";
import type { Question } from "@/types/quiz";

const sampleQuestion: Question = {
  id: "sample",
  text: "세상에서 가장 빠른 새는?",
  choices: ["참새", "독수리", "눈 깜짝할 새", "비둘기"],
  answerIndex: 2,
};

const baseProps = {
  question: sampleQuestion,
  progress: { current: 1, total: 30 },
  selectedIndex: null,
  comment: null,
  fallback: false,
  onAnswer: () => {},
  onNext: () => {},
} as const;

describe("QuizScreen", () => {
  it("shows progress as 'X / 30'", () => {
    render(<QuizScreen {...baseProps} progress={{ current: 7, total: 30 }} />);
    expect(screen.getByText("7 / 30")).toBeInTheDocument();
  });

  it("shows the question text", () => {
    render(<QuizScreen {...baseProps} />);
    expect(screen.getByText("세상에서 가장 빠른 새는?")).toBeInTheDocument();
  });

  it("renders 4 choices as buttons", () => {
    render(<QuizScreen {...baseProps} />);
    expect(screen.getByRole("button", { name: /참새/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /독수리/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /눈 깜짝할 새/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /비둘기/ })).toBeInTheDocument();
  });

  it("fires onAnswer with the clicked index", async () => {
    const user = userEvent.setup();
    const onAnswer = vi.fn();
    render(<QuizScreen {...baseProps} onAnswer={onAnswer} />);
    await user.click(screen.getByRole("button", { name: /눈 깜짝할 새/ }));
    expect(onAnswer).toHaveBeenCalledWith(2);
  });

  it("marks correct answer with data-state='correct' when selected", () => {
    render(<QuizScreen {...baseProps} selectedIndex={2} />);
    const correct = screen.getByRole("button", { name: /눈 깜짝할 새/ });
    expect(correct).toHaveAttribute("data-state", "correct");
  });

  it("marks wrong user pick with 'wrong' and the correct answer with 'correct'", () => {
    render(<QuizScreen {...baseProps} selectedIndex={0} />);
    const userPicked = screen.getByRole("button", { name: /참새/ });
    const correct = screen.getByRole("button", { name: /눈 깜짝할 새/ });
    expect(userPicked).toHaveAttribute("data-state", "wrong");
    expect(correct).toHaveAttribute("data-state", "correct");
  });

  it("disables all choice buttons after an answer is selected", () => {
    render(<QuizScreen {...baseProps} selectedIndex={0} />);
    for (const text of ["참새", "독수리", "눈 깜짝할 새", "비둘기"]) {
      expect(screen.getByRole("button", { name: new RegExp(text) })).toBeDisabled();
    }
  });

  it("keeps 다음 disabled before any answer", () => {
    render(<QuizScreen {...baseProps} />);
    expect(screen.getByRole("button", { name: "다음" })).toBeDisabled();
  });

  it("keeps 다음 disabled while comment is still loading (selectedIndex set but comment null)", () => {
    render(<QuizScreen {...baseProps} selectedIndex={2} comment={null} />);
    expect(screen.getByRole("button", { name: "다음" })).toBeDisabled();
  });
});
