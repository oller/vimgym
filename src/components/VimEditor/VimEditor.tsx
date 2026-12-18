import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { json } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";
import { Compartment, EditorState } from "@codemirror/state";
import { drawSelection, EditorView, keymap } from "@codemirror/view";
import NumberFlow from "@number-flow/react";
import { getCM, Vim, vim } from "@replit/codemirror-vim";
import { tokyoNightStorm } from "@uiw/codemirror-theme-tokyo-night-storm";
import { useEffect, useId, useRef, useState } from "react";
import type { Level } from "../../data/levels";
import { getLevel } from "../../data/levels";
import { useLevelId } from "../../hooks/useLevelId";
import { useGameStore } from "../../store/useGameStore";
import { cn } from "../../utils/cn";
import { normalizeKeydownEvent, normalizeVimKey } from "../../utils/keyboard";
import { useVimSetup } from "./useVimSetup";
import { VimStatusBar } from "./VimStatusBar";

/**
 * Module-level Vim.handleKey wrapper.
 *
 * Intercepts every key that vim processes - regardless of input method
 * (keydown on desktop, composition/mutation on mobile). Installed once
 * at module load, reads state directly from the store each call, so
 * there are no stale closures or test-isolation issues.
 *
 * A synchronous flag (`keydownHandledCurrentEvent`) coordinates with the
 * per-instance keydown listener: if keydown already logged the key
 * (desktop), the wrapper skips it. On mobile where keydown fires
 * "Unidentified", the flag stays false and the wrapper logs the key.
 */
let keydownHandledCurrentEvent = false;
let handleKeyDepth = 0;

const originalHandleKey = Vim.handleKey.bind(Vim);
Vim.handleKey = (
  cm: Parameters<typeof Vim.handleKey>[0],
  key: string,
  origin: string,
) => {
  handleKeyDepth++;
  try {
    // Only log at the top-level call (depth 1). Vim internally
    // re-dispatches keys for mapped motions (e.g. space -> 'l'),
    // which would cause ghost keystrokes at depth > 1.
    if (handleKeyDepth === 1) {
      if (!keydownHandledCurrentEvent && !useGameStore.getState().isCompleted) {
        const normalized = normalizeVimKey(key);
        if (normalized) {
          useGameStore.getState().addKeyStroke(normalized);
        }
      }
      keydownHandledCurrentEvent = false;
    }
    return originalHandleKey(cm, key, origin);
  } finally {
    handleKeyDepth--;
  }
};

const readOnlyCompartment = new Compartment();

function getLanguageExtension(lang: Level["language"]) {
  switch (lang) {
    case "html":
      return html();
    case "json":
      return json();
    case "javascript":
      return javascript({ jsx: true, typescript: true });
    case "markdown":
      return markdown();
  }
}

const KeystrokeCounter = () => {
  const count = useGameStore((state) => state.history.length);
  return (
    <NumberFlow
      className="absolute top-4 left-6 text-tokyo-night-pink"
      value={count}
    />
  );
};

export const VimEditor = () => {
  const editorId = useId();
  const currentLevel = useGameStore((state) => state.currentLevel);
  const startText = useGameStore((state) => state.startText);
  const targetText = useGameStore((state) => state.targetText);
  const updateText = useGameStore((state) => state.updateText);
  const isCompleted = useGameStore((state) => state.isCompleted);
  const addKeyStroke = useGameStore((state) => state.addKeyStroke);
  const [, setLevelId] = useLevelId();
  const [vimMode, setVimMode] = useState("normal");
  const containerRef = useRef<HTMLDivElement>(null);
  const editorViewRef = useRef<EditorView | null>(null);

  const { setupVim } = useVimSetup(setLevelId);

  const levelObj = getLevel(currentLevel);
  const lang: Level["language"] = levelObj?.language ?? "markdown";

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    void currentLevel;

    const state = EditorState.create({
      doc: startText,
      extensions: [
        vim(),
        history(),
        drawSelection(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        getLanguageExtension(lang),
        tokyoNightStorm,
        EditorView.contentAttributes.of({ "aria-labelledby": editorId }),
        readOnlyCompartment.of(
          EditorState.readOnly.of(useGameStore.getState().isCompleted),
        ),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            updateText(update.state.doc.toString());
          }
        }),
      ],
    });

    const editorView = new EditorView({
      state,
      parent: container,
    });
    editorViewRef.current = editorView;
    editorView.focus();

    const cm = getCM(editorView);
    const cleanupVimSetup = setupVim(editorView);
    const handleModeChange = (e: { mode: string }) => {
      setVimMode(e.mode);
    };
    cm?.on("vim-mode-change", handleModeChange);

    // Desktop path: keydown fires with the actual key value.
    // On mobile, keydown fires "Unidentified" - skip and let
    // the module-level Vim.handleKey wrapper handle it instead.
    const handleEditorKeyDown = (event: KeyboardEvent) => {
      if (useGameStore.getState().isCompleted) return;
      if (event.key === "Unidentified") {
        keydownHandledCurrentEvent = false;
        return;
      }

      const key = normalizeKeydownEvent(event);
      if (!key) return;
      addKeyStroke(key);
      // Signal to the Vim.handleKey wrapper that we already logged this.
      keydownHandledCurrentEvent = true;
    };

    // Reset after bubbling finishes so events that do not invoke Vim.handleKey
    // (such as insert-mode typing) never leak the flag to a later mobile event.
    const handleEditorKeyDownBubble = () => {
      keydownHandledCurrentEvent = false;
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (!editorView.hasFocus) {
        editorView.focus();
      }
      e.preventDefault();
      e.stopPropagation();
    };

    editorView.dom.addEventListener("keydown", handleEditorKeyDown, true);
    editorView.dom.addEventListener(
      "keydown",
      handleEditorKeyDownBubble,
      false,
    );
    editorView.dom.addEventListener("mousedown", handleMouseDown, true);

    return () => {
      editorView.dom.removeEventListener("keydown", handleEditorKeyDown, true);
      editorView.dom.removeEventListener(
        "keydown",
        handleEditorKeyDownBubble,
        false,
      );
      editorView.dom.removeEventListener("mousedown", handleMouseDown, true);
      cm?.off("vim-mode-change", handleModeChange);
      cleanupVimSetup();
      keydownHandledCurrentEvent = false;
      editorView.destroy();
      editorViewRef.current = null;
    };
  }, [
    currentLevel,
    startText,
    lang,
    editorId,
    setupVim,
    updateText,
    addKeyStroke,
  ]);

  useEffect(() => {
    const view = editorViewRef.current;
    if (!view) return;
    view.dispatch({
      effects: readOnlyCompartment.reconfigure(
        EditorState.readOnly.of(isCompleted),
      ),
    });
  }, [isCompleted]);

  return (
    <div
      className={cn(
        "border text-xl md:text-3xl leading-8 md:leading-11 grow rounded-md font-roboto-mono overflow-hidden bg-tokyo-night-storm transition-colors flex flex-col",
        isCompleted ? "border-tokyo-night-turquoise" : "border-gray-800",
      )}
      data-testid="vim-editor"
    >
      <span className="sr-only" id={editorId}>
        Vim Editor
      </span>
      <div className="relative grow flex items-center px-4 overflow-x-auto thin-scrollbar">
        <div>
          <KeystrokeCounter />
        </div>
        <div>
          <div
            className={cn(
              "pl-1.5 mb-2 whitespace-pre-wrap",
              isCompleted ? "text-tokyo-night-turquoise" : "text-gray-600",
            )}
          >
            {targetText}
          </div>
          <div
            className="cm-theme"
            onMouseDownCapture={(e) => e.preventDefault()}
            ref={containerRef}
          />
        </div>
      </div>
      <VimStatusBar mode={vimMode} />
    </div>
  );
};
