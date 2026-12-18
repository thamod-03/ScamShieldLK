import { expect, test } from "@playwright/test";
import { academyCopy } from "../messages/academy";
import { emailLink, expectNoSeriousA11y, seedPassword } from "./helpers";

// Critical journeys on the local stack, in English. All data is fictional.

test("check a message and read the advisory result", async ({ page }) => {
  await page.goto("/detector");
  await page.getByRole("button", { name: /Try an example/ }).click();
  await page.getByRole("button", { name: "Analyze safely" }).click();
  await expect(page).toHaveURL(/\/detector\/[\w-]+$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Practical next steps" })).toBeVisible();
  await expect(page.getByText(/is not proof/)).toBeVisible();
  // Advisory only: the result never calls a message safe.
  await expect(page.getByText(/definitely safe|this message is safe/i)).toHaveCount(0);
  await expectNoSeriousA11y(page);
});

test("take a lesson and finish its quiz", async ({ page }) => {
  await page.goto("/academy/fake-job");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.goto("/academy/fake-job/quiz");
  await expect(page.locator("#quiz-title")).toBeVisible();
  for (let question = 0; question < 3; question++) {
    await page.getByRole("radio").first().check();
    await page.getByRole("button", { name: question === 2 ? "See my result" : "Next question" }).click();
  }
  await expect(page.getByRole("heading", { level: 1, name: /you completed the quiz/ })).toBeVisible();
  await expectNoSeriousA11y(page);
});

test("optional pre-lesson check is compared with the quiz and never saved", async ({ page }) => {
  const quiz = academyCopy.en.quiz;
  const wrongFirst = quiz.map(() => 0); // always the first choice: only one is correct
  const before = wrongFirst.filter((choice, index) => choice === quiz[index].answer).length;

  await page.goto("/academy/fake-job");
  await page.getByRole("button", { name: "Take the quick check" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Quick check before the lesson" })).toBeVisible();
  for (const [index, question] of quiz.entries()) {
    await page.getByRole("radio", { name: question.choices[wrongFirst[index]] }).check();
    await expect(page.getByText(question.explanation)).toHaveCount(0); // no answers shown yet
    await page.getByRole("button", { name: index === quiz.length - 1 ? "Start the lesson" : "Next question" }).click();
  }
  await expect(page.getByText("Quick check done.")).toBeVisible();

  await page.getByRole("group", { name: /Which warning signs do you spot/ }).getByRole("checkbox").first().check({ force: true });
  await page.getByRole("button", { name: "Submit answer" }).click();
  await page.getByRole("button", { name: "Take the 3-question quiz" }).click();
  for (const [index, question] of quiz.entries()) {
    await page.getByRole("radio", { name: question.choices[question.answer] }).check();
    await page.getByRole("button", { name: index === quiz.length - 1 ? "See my result" : "Next question" }).click();
  }

  const compare = page.getByRole("region", { name: "Before and after the lesson" });
  await expect(compare).toContainText(`${before} of 3 correct`);
  await expect(compare).toContainText("3 of 3 correct");
  await expect(compare).toContainText("You answered more questions correctly after the lesson.");
  await expect(compare).toContainText("Nothing is saved");
  const stored = await page.evaluate(() => JSON.stringify({ ...window.localStorage }) + JSON.stringify({ ...window.sessionStorage }));
  expect(stored).not.toMatch(/precheck|quickCheck/i);
  await expectNoSeriousA11y(page);
});

test("view ScamRadar and submit a private report", async ({ page }) => {
  await page.goto("/radar");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Reported patterns by district" })).toBeVisible();

  await page.goto("/radar/report");
  await page.getByLabel("What kind of pattern did you see?").selectOption("fake_job");
  await page.getByRole("group", { name: "Where did you encounter it?" }).getByRole("radio").first().check({ force: true });
  await page.getByLabel("What happened? (optional)").fill("Playwright fixture: a fictional job offer asked for a registration fee.");
  await page.getByRole("checkbox", { name: /stored privately for moderation/ }).check();
  await page.getByRole("button", { name: "Submit private report" }).click();
  await expect(page.getByRole("heading", { name: "Report received for review" })).toBeVisible();
  await expectNoSeriousA11y(page);
});

test("sign up, confirm the email and reset the password", async ({ page }) => {
  const stamp = Date.now().toString(36);
  const email = `pw-${stamp}@example.test`;
  const password = `Fictional${stamp}1`;

  await page.goto("/sign-up");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Username").fill(`pw${stamp}`);
  await page.getByRole("textbox", { name: "Password", exact: true }).fill(password);
  await page.getByRole("textbox", { name: "Confirm password", exact: true }).fill(password);
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByRole("heading", { name: "Check your email" })).toBeVisible();

  await page.goto(await emailLink(email, "email"));
  await page.getByRole("button", { name: "Confirm email address" }).click();
  await expect(page.getByText("Your email address is confirmed.")).toBeVisible();

  await page.goto("/forgot-password");
  await page.getByLabel("Email address").fill(email);
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText(/we have sent a password reset link/)).toBeVisible();

  await page.goto(await emailLink(email, "recovery"));
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page).toHaveURL(/\/reset-password/);
  const next = `${password}x`;
  await page.getByRole("textbox", { name: "New password", exact: true }).fill(next);
  await page.getByRole("textbox", { name: "Confirm new password", exact: true }).fill(next);
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page.getByText(/Your password has been changed/)).toBeVisible();
});

test("a signed-in reporter links a report and follows its status", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email address").fill("learner@example.test");
  await page.getByRole("textbox", { name: "Password", exact: true }).fill(seedPassword);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL("/");

  await page.goto("/radar/report");
  const link = page.getByRole("checkbox", { name: "Link this report to my account as @demo_learner" });
  await expect(link).not.toBeChecked(); // anonymous stays the default
  await page.getByLabel("What kind of pattern did you see?").selectOption("prize");
  await page.getByRole("group", { name: "Where did you encounter it?" }).getByRole("radio").first().check({ force: true });
  await page.getByLabel("What happened? (optional)").fill("Playwright fixture: a fictional prize message linked to an account.");
  await link.check();
  await page.getByRole("checkbox", { name: /stored privately for moderation/ }).check();
  await page.getByRole("button", { name: "Submit private report" }).click();
  await expect(page.getByText("This report is linked to @demo_learner.")).toBeVisible();

  await page.goto("/account");
  const reports = page.getByRole("region", { name: "My reports" });
  await expect(reports.getByText("Received").first()).toBeVisible();
  await expect(reports).not.toContainText("Playwright fixture"); // status only, never the text
  await expectNoSeriousA11y(page);
});

test("a moderator opens the review queue", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByLabel("Email address").fill("moderator@example.test");
  await page.getByRole("textbox", { name: "Password", exact: true }).fill(seedPassword);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/moderation");
  await expect(page.getByRole("tab", { name: /Review queue/ })).toBeVisible();
  await expectNoSeriousA11y(page);
});

test("keyboard: the skip link comes first and moves focus to the main content", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});
