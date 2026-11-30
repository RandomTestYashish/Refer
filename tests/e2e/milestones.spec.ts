import { expect, test } from "@playwright/test";
import { landing, openAt, referral, ui } from "./helpers";
import type { Page } from "@playwright/test";

/** The full badge grid lives on the Milestones screen ("view all"). */
const milestonesScreen = (page: Page, state: Record<string, unknown> = {}) =>
  openAt(page, [{ id: "a_home" }, { id: "a_landing" }, { id: "a_milestones" }], state);

const ALL = ["bronze", "silver", "gold", "platinum"];

test.describe("Milestones", () => {
  test("new user: everything locked; shelf explains reward and next step (no tiles)", async ({ page }) => {
    await milestonesScreen(page);
    for (const id of ALL) await expect(ui(page).getByTestId(`shelf-${id}`)).toHaveAttribute("data-status", "locked");
    await expect(ui(page).getByTestId("badge-bronze")).toHaveCount(0);
    const hero = ui(page).getByTestId("milestones-first");
    await expect(ui(page).getByTestId("milestone-summary")).toHaveCount(0);
    const zero = ui(page).getByTestId("milestone-zero");
    await expect(zero).toContainText("Start your collection");
    await expect(zero).toContainText("Unlock your first badge");
    await expect(zero).toContainText("Bronze · ₹25 reward");
    await expect(hero).toContainText("1 more successful referral to unlock Bronze.");
    await expect(hero).toContainText("Collect all 4 badges every month");
    await ui(page).getByTestId("shelf-silver").click();
    await expect(ui(page).getByTestId("milestone-zero")).toHaveCount(0);
    await expect(hero).toContainText("Reward to be announced");
    await expect(hero).toContainText("Next: Gold at 15 referrals");
    await ui(page).getByTestId("shelf-platinum").click();
    await expect(hero).toContainText("₹200 reward");
  });

  test("pending: a friend in progress could earn the next tier", async ({ page }) => {
    await milestonesScreen(page, { referrals: [referral("r1", "pending_recharge")] });
    await expect(ui(page).getByTestId("shelf-bronze")).toHaveAttribute("data-status", "pending");
    await expect(ui(page).getByTestId("milestones-first")).toContainText("1 friend is on the way");
  });

  test("earning Bronze celebrates once", async ({ page }) => {
    await landing(page, { pastSuccesses: 1 });
    const dlg = ui(page).getByTestId("unlock-celebration");
    await expect(dlg).toBeVisible();
    await expect(dlg).toContainText("Bronze badge earned");
    await ui(page).getByRole("button", { name: "Close" }).click();
    await expect(dlg).toHaveCount(0);
    await expect(ui(page).getByTestId("shelf-bronze")).toHaveAttribute("data-status", "earned");
    await page.reload();
    await page.waitForTimeout(900);
    await expect(dlg).toHaveCount(0);
  });

  test("monthly boundary: progress stops at Platinum", async ({ page }) => {
    await milestonesScreen(page, { pastSuccesses: 42, celebrated: ALL });
    for (const id of ALL) await expect(ui(page).getByTestId(`shelf-${id}`)).toHaveAttribute("data-status", "earned");
    await expect(ui(page).getByTestId("milestones-first")).toHaveAttribute("data-tier", "platinum");
    await expect(ui(page).getByTestId("milestones-first")).toContainText("30 / 30");
  });

  test("hero features the next badge in full colour on its own tint", async ({ page }) => {
    await landing(page);
    const hero = ui(page).getByTestId("milestones-first");
    await expect(hero).toHaveAttribute("data-tier", "bronze");
    await expect(ui(page).getByTestId("featured-badge")).toHaveAttribute("data-status", "locked");
    await expect(hero).toContainText("1 more successful referral to unlock Bronze.");
    await expect(hero).toContainText("₹25 reward");
  });

  test("hero: shelf switches the featured badge and tint; badge spins on tap", async ({ page }) => {
    await landing(page, { pastSuccesses: 6, celebrated: ["bronze", "silver"] });
    const hero = ui(page).getByTestId("milestones-first");
    await expect(hero).toHaveAttribute("data-tier", "gold");
    await expect(ui(page).getByTestId("shelf-silver")).toHaveAttribute("data-status", "earned");
    await ui(page).getByTestId("shelf-platinum").click();
    await expect(hero).toHaveAttribute("data-tier", "platinum");
    await expect(hero).toContainText("₹200 reward");
    await expect(hero).toContainText("Platinum is the highest tier you can reach each month.");
    await ui(page).getByTestId("shelf-silver").click();
    await expect(hero).toContainText("You earned Silver");
    await ui(page).getByTestId("featured-badge").click({ force: true }); // it floats gently, so it is never "still"
    await expect(ui(page).getByTestId("featured-badge")).toBeVisible();
  });
});
