import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QuizApp } from "./quiz-app";

const originalFetch = globalThis.fetch;

function mockFetchOnce(response: { comment?: string; fallback?: boolean }) {
  const fn = vi.fn().mockResolvedValueOnce({
    ok: true,
    json: async () => response,
  } as Response);
  globalThis.fetch = fn as unknown as typeof fetch;
  return fn;
}

beforeEach(() => {
  globalThis.fetch = originalFetch;
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

async function startSession(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: /중간/ }));
  await user.click(screen.getByRole("button", { name: "시작" }));
}

async function clickFirstChoice(user: ReturnType<typeof userEvent.setup>) {
  // Skip the header's dark-mode toggle (carries an aria-label) and the "다음" button.
  const buttons = screen
    .getAllByRole("button")
    .filter((b) => !b.hasAttribute("aria-label") && b.textContent !== "다음");
  await user.click(buttons[0]);
}

describe("QuizApp", () => {
  it("transitions from Start to Quiz when 시작 is clicked after a tone is selected", async () => {
    const user = userEvent.setup();
    render(<QuizApp />);
    expect(screen.getByText("넌센스 퀴즈 30")).toBeInTheDocument();
    await startSession(user);
    expect(screen.getByText("1 / 30")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "다음" })).toBeInTheDocument();
  });

  it("shows the AI 평가 중 placeholder while the fetch is pending", async () => {
    let resolveFetch: ((value: Response) => void) | undefined;
    const pending = new Promise<Response>((r) => {
      resolveFetch = r;
    });
    globalThis.fetch = vi.fn().mockReturnValueOnce(pending) as unknown as typeof fetch;
    const user = userEvent.setup();
    render(<QuizApp />);
    await startSession(user);
    await clickFirstChoice(user);
    expect(screen.getByText(/AI가 평가 중/)).toBeInTheDocument();
    // Resolve so React can unmount cleanly without warning
    resolveFetch?.({ ok: true, json: async () => ({ comment: "ok", fallback: false }) } as Response);
  });

  it("displays the response comment and enables 다음 when fetch resolves", async () => {
    mockFetchOnce({ comment: "이걸 틀려요? 진심이에요?", fallback: false });
    const user = userEvent.setup();
    render(<QuizApp />);
    await startSession(user);
    await clickFirstChoice(user);
    await waitFor(() => {
      expect(screen.getByText("이걸 틀려요? 진심이에요?")).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: "다음" })).not.toBeDisabled();
  });

  it("displays the fallback text and enables 다음 when fetch returns fallback", async () => {
    mockFetchOnce({ comment: "AI가 잠시 입을 그쳐서…", fallback: true });
    const user = userEvent.setup();
    render(<QuizApp />);
    await startSession(user);
    await clickFirstChoice(user);
    await waitFor(() => {
      expect(screen.getByText("AI가 잠시 입을 그쳐서…")).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: "다음" })).not.toBeDisabled();
  });

  it("advances to the next question when 다음 is clicked", async () => {
    mockFetchOnce({ comment: "ok", fallback: false });
    const user = userEvent.setup();
    render(<QuizApp />);
    await startSession(user);
    await clickFirstChoice(user);
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "다음" })).not.toBeDisabled();
    });
    await user.click(screen.getByRole("button", { name: "다음" }));
    expect(screen.getByText("2 / 30")).toBeInTheDocument();
  });

  it("falls back to the spec fallback text when fetch rejects", async () => {
    globalThis.fetch = vi.fn().mockRejectedValueOnce(new Error("network down")) as unknown as typeof fetch;
    const user = userEvent.setup();
    render(<QuizApp />);
    await startSession(user);
    await clickFirstChoice(user);
    await waitFor(() => {
      expect(screen.getByText("AI가 잠시 입을 그쳐서…")).toBeInTheDocument();
    });
  });
});
