import { expect, test } from "@playwright/test";

test("production smoke: solve level 1, verify motion log, reset, and open about modal", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      errors.push(msg.text());
    }
  });

  // Fulfill third-party analytics script with an empty JS response to avoid console/network errors
  await page.route("**/*vexo.co/**", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: "",
    }),
  );

  await page.goto("/");

  const editor = page.getByRole("textbox");
  await expect(editor).toBeVisible();
  await editor.click();

  await page.keyboard.type("fsldt.");

  await expect(
    page.getByRole("heading", { name: "Level Complete" }),
  ).toBeVisible();
  await expect(page.getByLabel("keystrokes")).toContainText("6");
  await expect(page.getByText(/find 's'/i)).toBeVisible();

  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/levelId=typos-galore/);

  await page.getByRole("button", { name: "Reset Level" }).click();
  await expect(page.getByText("Start typing...")).toBeVisible();

  await page.getByRole("button", { name: "About", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();

  expect(errors).toEqual([]);
});
