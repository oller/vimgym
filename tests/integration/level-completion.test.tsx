import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test as it } from "vitest";
import App from "../../src/App";
import { LEVELS } from "../../src/data/levels";
import { useGameStore } from "../../src/store/useGameStore";
import { createTestQueryClient } from "../helpers/renderWithProviders";

const renderApp = () => {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>,
  );
};

beforeEach(() => {
  useGameStore.getState().setLevel(LEVELS[0].id);
});

afterEach(() => {
  window.history.replaceState({}, "", "/");
});

it("complete level 1 with keystrokes fsldt. and verify score is 6", async () => {
  const user = userEvent.setup();
  renderApp();

  const editor = await screen.findByRole("textbox", {}, { timeout: 3000 });
  await user.click(editor);

  const solution = "fsldt.";
  await user.keyboard(solution);

  const completeMessage = await screen.findByRole(
    "heading",
    { level: 2, name: "Level Complete" },
    { timeout: 3000 },
  );
  expect(completeMessage).toBeInTheDocument();

  const keystrokeCount = screen.getByLabelText("keystrokes");
  expect(keystrokeCount.textContent).toContain(`${solution.length}`);

  // Type extra characters after completion; count must stay at 6
  await user.keyboard("jjkk");
  expect(keystrokeCount.textContent).toContain(`${solution.length}`);

  // Press Enter to advance to next level
  await user.keyboard("{Enter}");

  await waitFor(() => {
    expect(
      screen.queryByRole("heading", { level: 2, name: "Level Complete" }),
    ).not.toBeInTheDocument();
  });
  expect(useGameStore.getState().currentLevel).toBe(LEVELS[1].id);
});

it("invalid levelId in URL falls back to delete-words and About modal opens", async () => {
  const user = userEvent.setup();
  window.history.replaceState({}, "", "/?levelId=nonexistent-level");

  renderApp();

  expect(
    await screen.findByText(/Delete 'over the lazy dog' from the sentence/),
  ).toBeInTheDocument();
  expect(
    await screen.findByRole("textbox", {}, { timeout: 3000 }),
  ).toHaveTextContent(LEVELS[0].startText);

  await user.click(screen.getByRole("button", { name: "About" }));
  expect(
    await screen.findByRole("dialog", {}, { timeout: 3000 }),
  ).toBeInTheDocument();
});
