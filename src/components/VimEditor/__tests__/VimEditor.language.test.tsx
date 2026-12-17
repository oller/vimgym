import { screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithRouter } from "../../../../tests/helpers/renderWithProviders";
import { LEVELS } from "../../../data/levels";
import { useGameStore } from "../../../store/useGameStore";
import { VimEditor } from "../VimEditor";

// Mock language extensions
vi.mock("@codemirror/lang-html", () => ({ html: vi.fn(() => []) }));
vi.mock("@codemirror/lang-javascript", () => ({ javascript: vi.fn(() => []) }));
vi.mock("@codemirror/lang-markdown", () => ({ markdown: vi.fn(() => []) }));
vi.mock("@codemirror/lang-json", () => ({ json: vi.fn(() => []) }));

import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { json } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";

vi.mock("../../../data/levels", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../../data/levels")>();
  return {
    ...actual,
    getLevel: (id: string) => {
      if (id === "test-html") return { id, language: "html" };
      if (id === "test-js") return { id, language: "javascript" };
      if (id === "test-md") return { id, language: "markdown" };
      if (id === "test-json") return { id, language: "json" };
      if (id === "test-default") return { id };
      return actual.getLevel(id);
    },
  };
});

describe("VimEditor - Language Switching", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useGameStore.getState().setLevel(LEVELS[0].id);
  });

  it("loads markdown extension for markdown levels", async () => {
    useGameStore.setState({ currentLevel: "test-md", isCompleted: false });
    renderWithRouter(<VimEditor />);
    await waitFor(() =>
      expect(screen.getByRole("textbox")).toBeInTheDocument(),
    );
    expect(markdown).toHaveBeenCalled();
  });

  it("loads json extension for json levels", async () => {
    useGameStore.setState({ currentLevel: "test-json", isCompleted: false });
    renderWithRouter(<VimEditor />);
    await waitFor(() =>
      expect(screen.getByRole("textbox")).toBeInTheDocument(),
    );
    expect(json).toHaveBeenCalled();
  });

  it("loads html extension for html levels", async () => {
    useGameStore.setState({ currentLevel: "test-html", isCompleted: false });
    renderWithRouter(<VimEditor />);
    await waitFor(() =>
      expect(screen.getByRole("textbox")).toBeInTheDocument(),
    );
    expect(html).toHaveBeenCalled();
  });

  it("loads javascript extension for javascript levels", async () => {
    useGameStore.setState({ currentLevel: "test-js", isCompleted: false });
    renderWithRouter(<VimEditor />);
    await waitFor(() =>
      expect(screen.getByRole("textbox")).toBeInTheDocument(),
    );
    expect(javascript).toHaveBeenCalledWith({ jsx: true, typescript: true });
  });

  it("defaults to markdown if no language is specified", async () => {
    useGameStore.setState({ currentLevel: "test-default", isCompleted: false });
    renderWithRouter(<VimEditor />);
    await waitFor(() =>
      expect(screen.getByRole("textbox")).toBeInTheDocument(),
    );
    expect(markdown).toHaveBeenCalled();
  });
});
