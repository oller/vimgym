import { useEffect, useRef } from "react";

/**
 * A hook that scrolls an element into view when a dependency changes.
 * Returns a ref to be attached to the target element.
 */
export const useScrollIntoView = <T extends HTMLElement>(
  trigger: unknown,
  options: ScrollIntoViewOptions = { behavior: "smooth", block: "nearest" },
) => {
  const ref = useRef<T>(null);
  const { behavior = "smooth", block = "nearest", inline } = options;

  useEffect(() => {
    void trigger;
    if (!ref.current) return;

    let innerRafId: number | undefined;
    const outerRafId = requestAnimationFrame(() => {
      innerRafId = requestAnimationFrame(() => {
        if (ref.current && typeof ref.current.scrollIntoView === "function") {
          const scrollOptions: ScrollIntoViewOptions =
            inline !== undefined
              ? { behavior, block, inline }
              : { behavior, block };
          ref.current.scrollIntoView(scrollOptions);
        }
      });
    });

    return () => {
      cancelAnimationFrame(outerRafId);
      if (innerRafId !== undefined) {
        cancelAnimationFrame(innerRafId);
      }
    };
  }, [trigger, behavior, block, inline]);

  return ref;
};
