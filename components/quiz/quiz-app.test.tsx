import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QuizApp } from "./quiz-app";

describe("QuizApp", () => {
  it("transitions from Start to Quiz when 시작 is clicked after a tone is selected", async () => {
    const user = userEvent.setup();
    render(<QuizApp />);

    // Start screen visible
    expect(screen.getByText("넌센스 퀴즈 30")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /중간/ }));
    await user.click(screen.getByRole("button", { name: "시작" }));

    // Quiz screen visible: progress "1 / 30" and a "다음" button
    expect(screen.getByText("1 / 30")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "다음" })).toBeInTheDocument();
  });
});
