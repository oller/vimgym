import "@testing-library/jest-dom/vitest";
import { beforeEach, vi } from "vitest";
import { logger } from "../src/utils/logger";

// Silence logger in tests
logger.setLevel("silent");

vi.mock("varlock/env", () => ({
  ENV: {
    VITE_SUPABASE_URL: "",
    VITE_SUPABASE_ANON_KEY: "",
  },
}));

const rejectFetch = vi.fn(() => {
  return Promise.reject(new Error("Network request attempted during test!"));
});
vi.stubGlobal("fetch", rejectFetch);

const { createDefaultMockSupabaseClient, mockGetSupabaseClient } = vi.hoisted(
  () => {
    const createClient = () => ({
      rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
      from: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockResolvedValue({ data: null, error: null }),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: null, error: null }),
    });

    return {
      createDefaultMockSupabaseClient: createClient,
      mockGetSupabaseClient: vi.fn(() => createClient()),
    };
  },
);

// Global Supabase mock
vi.mock("../src/lib/supabase/client", () => ({
  getSupabaseClient: mockGetSupabaseClient,
}));

// In-memory localStorage mock for both node and jsdom environments
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => (Object.hasOwn(store, key) ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(globalThis, "localStorage", {
  value: localStorageMock,
  configurable: true,
  writable: true,
});

if (typeof window !== "undefined") {
  Object.defineProperty(window, "localStorage", {
    value: localStorageMock,
    configurable: true,
    writable: true,
  });

  if (typeof globalThis.ResizeObserver === "undefined") {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }

  if (typeof HTMLDialogElement !== "undefined") {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute("open");
      this.dispatchEvent(new Event("close"));
    };
  }
}

beforeEach(() => {
  vi.stubGlobal("fetch", rejectFetch);
  localStorageMock.clear();
  mockGetSupabaseClient.mockReset();
  mockGetSupabaseClient.mockImplementation(() =>
    createDefaultMockSupabaseClient(),
  );

  if (typeof window !== "undefined") {
    window.HTMLElement.prototype.scrollIntoView = vi.fn();
  }

  if (typeof document !== "undefined") {
    document.createRange = () => {
      const range = new Range();
      range.getBoundingClientRect = () => ({
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        toJSON: () => {},
      });
      range.getClientRects = () => ({
        length: 0,
        item: () => null,
        [Symbol.iterator]: [][Symbol.iterator],
      });
      return range;
    };
  }
});
