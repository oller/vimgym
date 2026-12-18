import { toggleLineComment } from "@codemirror/commands";
import type { EditorView } from "@codemirror/view";
import { Vim } from "@replit/codemirror-vim";
import { useCallback } from "react";
import { LEVELS } from "../../data/levels";
import { useGameStore } from "../../store/useGameStore";

type VimContext = {
  editorView: EditorView;
  setLevelId: (id: string) => void;
};

let activeVimContext: VimContext | null = null;
let isVimRegistered = false;

function registerVimCommands() {
  if (isVimRegistered) return;
  isVimRegistered = true;

  // Define Ex commands
  for (const cmd of ["q", "wq", "qa"]) {
    Vim.defineEx(cmd, "", () => {
      useGameStore.getState().setPoweredOff(true);
    });
  }

  // Add comment operator (gcc, gcaw, etc)
  Vim.defineOperator(
    "comment",
    (
      _cm: unknown,
      _args: unknown,
      ranges: {
        anchor: { line: number; ch: number };
        head: { line: number; ch: number };
      }[],
    ) => {
      const editorView = activeVimContext?.editorView;
      if (!editorView || ranges.length === 0) return;

      const docLines = editorView.state.doc.lines;
      const line = (n: number) =>
        editorView.state.doc.line(Math.min(Math.max(n, 1), docLines));

      const selections = ranges.map((r) => {
        const anchorLine = line(r.anchor.line + 1);
        const from = anchorLine.from + Math.min(r.anchor.ch, anchorLine.length);

        let to: number;
        if (r.head.line >= docLines) {
          // If the head is at or beyond the last line, include the entire last line
          const lastLine = editorView.state.doc.line(docLines);
          to = lastLine.to;
        } else {
          const headLine = line(r.head.line + 1);
          to = headLine.from + Math.min(r.head.ch, headLine.length);
        }

        return { anchor: from, head: to };
      });

      editorView.dispatch({
        selection: { anchor: selections[0].anchor, head: selections[0].head },
      });

      toggleLineComment(editorView);

      // Clamp cursor position because uncommenting shortens the document
      const newCursorPos = Math.min(
        selections[0].anchor,
        selections[0].head,
        editorView.state.doc.length,
      );
      editorView.dispatch({
        selection: { anchor: newCursorPos, head: newCursorPos },
      });
    },
  );

  // Map gc to the comment operator
  Vim.mapCommand("gc", "operator", "comment", {}, {});

  // Level navigation command :e <n>
  Vim.defineEx("e", "", (_cm, params) => {
    const ctx = activeVimContext;
    if (!ctx) return;

    const arg = params.argString?.trim();
    if (!arg) {
      useGameStore.getState().resetLevel();
      return;
    }

    const levelIndex = Number.parseInt(arg, 10);
    if (
      Number.isNaN(levelIndex) ||
      levelIndex < 1 ||
      levelIndex > LEVELS.length
    ) {
      return;
    }

    const level = LEVELS[levelIndex - 1];
    if (level) {
      ctx.setLevelId(level.id);
    }
  });
}

export function useVimSetup(setLevelId: (id: string) => void) {
  const setupVim = useCallback(
    (editorView: EditorView) => {
      registerVimCommands();
      const ctx: VimContext = { editorView, setLevelId };
      activeVimContext = ctx;

      return () => {
        if (activeVimContext === ctx) {
          activeVimContext = null;
        }
      };
    },
    [setLevelId],
  );

  return { setupVim };
}
