import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { AboutModal } from "../AboutModal";
import { Modal } from "../Modal";
import { MotionLogInfoModal } from "../MotionLogInfoModal";

describe("Modal", () => {
  it("renders children with dialog semantics and aria attributes when open", () => {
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
    expect(dialog).toHaveAttribute("aria-modal", "true");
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

  it("calls onClose on Escape key, close button click, and backdrop click", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const { container } = render(
      <Modal onClose={onClose}>
        <p>Content</p>
      </Modal>,
    );

    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(2);

    const backdrop = container.querySelector('[aria-hidden="true"]');
    expect(backdrop).not.toBeNull();
    if (backdrop) {
      fireEvent.click(backdrop);
    }
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("hides close button when showCloseButton is false or onClose is omitted", () => {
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
    expect(
      screen.queryByRole("button", { name: "Close" }),
    ).not.toBeInTheDocument();
  });
});

describe("AboutModal", () => {
  it("renders about content and triggers onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<AboutModal isOpen onClose={onClose} />);

    expect(
      screen.getByRole("heading", { name: /About VimGym/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "David" })).toHaveAttribute(
      "href",
      "https://davidollerhead.com",
    );

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

describe("MotionLogInfoModal", () => {
  it("renders motion log info and triggers onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<MotionLogInfoModal isOpen onClose={onClose} />);

    expect(
      screen.getByRole("heading", { name: "The Motion Log" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "vimsplain" })).toHaveAttribute(
      "href",
      "https://www.npmjs.com/package/vimsplain",
    );

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledOnce();
  });
});
