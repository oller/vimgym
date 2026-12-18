import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AboutModal } from "../AboutModal";
import { Modal } from "../Modal";
import { MotionLogInfoModal } from "../MotionLogInfoModal";

describe("Modal", () => {
  it("renders native dialog with top-layer semantics and aria attributes when open", () => {
    render(
      <Modal
        ariaDescribedBy="modal-desc"
        ariaLabelledBy="modal-title"
        onClose={vi.fn()}
      >
        <h2 id="modal-title">Title</h2>
        <p id="modal-desc">Description</p>
      </Modal>,
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog.tagName).toBe("DIALOG");
    expect(dialog).toHaveAttribute("open");
    expect(dialog).not.toHaveAttribute("aria-modal");
    expect(dialog).toHaveAttribute("closedby", "any");
    expect(dialog).toHaveAttribute("aria-labelledby", "modal-title");
    expect(dialog).toHaveAttribute("aria-describedby", "modal-desc");
    expect(screen.getByText("Description")).toBeInTheDocument();
  });

  it("returns null when isOpen is false", () => {
    const { container } = render(
      <Modal isOpen={false} onClose={vi.fn()}>
        <p>Hidden</p>
      </Modal>,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("calls onClose on close button click, light-dismiss fallback, and native close event", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal onClose={onClose}>
        <p>Content</p>
      </Modal>,
    );

    const dialog = screen.getByRole("dialog") as HTMLDialogElement;
    vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue({
      x: 100,
      y: 100,
      left: 100,
      top: 100,
      right: 300,
      bottom: 300,
      width: 200,
      height: 200,
      toJSON: () => {},
    });

    // Clicking inside dialog bounds does not trigger light dismiss
    fireEvent(
      dialog,
      new MouseEvent("pointerdown", { clientX: 150, clientY: 150 }),
    );
    fireEvent(
      dialog,
      new MouseEvent("pointerup", { clientX: 150, clientY: 150 }),
    );
    expect(onClose).not.toHaveBeenCalled();

    // Clicking close button closes dialog and calls onClose
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    // Re-open to test pointer light-dismiss fallback outside dialog bounds
    dialog.showModal();
    fireEvent(
      dialog,
      new MouseEvent("pointerdown", { clientX: 10, clientY: 10 }),
    );
    fireEvent(
      dialog,
      new MouseEvent("pointerup", { clientX: 10, clientY: 10 }),
    );
    expect(onClose).toHaveBeenCalledTimes(2);

    dialog.showModal();
    dialog.dispatchEvent(new Event("close"));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("sets closedby='none', prevents cancel, and hides close button when non-dismissible or showCloseButton is false", () => {
    const { rerender } = render(
      <Modal onClose={vi.fn()} showCloseButton={false}>
        <p>No Close</p>
      </Modal>,
    );
    expect(
      screen.queryByRole("button", { name: "Close" }),
    ).not.toBeInTheDocument();

    rerender(
      <Modal>
        <p>No Handler</p>
      </Modal>,
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("closedby", "none");
    expect(
      screen.queryByRole("button", { name: "Close" }),
    ).not.toBeInTheDocument();

    const cancelEvent = new Event("cancel", { cancelable: true });
    dialog.dispatchEvent(cancelEvent);
    expect(cancelEvent.defaultPrevented).toBe(true);
  });
});

describe("AboutModal", () => {
  it("renders about content with labelled dialog and triggers onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<AboutModal isOpen onClose={onClose} />);

    const dialog = screen.getByRole("dialog");
    const heading = screen.getByRole("heading", { name: /About VimGym/i });
    expect(dialog.getAttribute("aria-labelledby")).toBe(
      heading.getAttribute("id"),
    );
    expect(screen.getByRole("link", { name: "David" })).toHaveAttribute(
      "href",
      "https://davidollerhead.com",
    );

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe("MotionLogInfoModal", () => {
  it("renders motion log info with labelled dialog and triggers onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<MotionLogInfoModal isOpen onClose={onClose} />);

    const dialog = screen.getByRole("dialog");
    const heading = screen.getByRole("heading", { name: "The Motion Log" });
    expect(dialog.getAttribute("aria-labelledby")).toBe(
      heading.getAttribute("id"),
    );
    expect(screen.getByRole("link", { name: "vimsplain" })).toHaveAttribute(
      "href",
      "https://www.npmjs.com/package/vimsplain",
    );

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
