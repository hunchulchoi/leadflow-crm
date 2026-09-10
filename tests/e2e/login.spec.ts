import { expect, test } from "@playwright/test";

test.describe("로그인 화면", () => {
  test("비로그인 사용자는 보호된 경로에서 로그인으로 이동하고 로그인 폼을 사용한다", async ({ page }) => {
    await page.goto("/leads");
    await expect(page).toHaveURL(/\/login\?next=%2Fleads/);
    await expect(page.getByRole("heading", { name: "LeadFlow CRM" })).toBeVisible();
    await expect(page.getByLabel("이메일")).toBeVisible();
    await expect(page.getByLabel("비밀번호")).toBeVisible();
    await expect(page.getByRole("button", { name: "로그인" })).toBeVisible();
  });

  test("로그인 장식 이미지는 화면 크기에 맞게 표시된다", async ({ page }) => {
    await page.goto("/login");
    const visual = page.getByTestId("login-success-visual");
    await expect(visual).toHaveAttribute("src", /login-success-businessman\.avif/);
    if ((page.viewportSize()?.width ?? 0) >= 1024) await expect(visual).toBeVisible();
    else await expect(visual).toBeHidden();
  });

  test("모바일에서 로그인 필드와 버튼이 충분히 표시된다", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByLabel("이메일")).toBeInViewport();
    await expect(page.getByLabel("비밀번호")).toBeInViewport();
    await expect(page.getByRole("button", { name: "로그인" })).toBeInViewport();
  });
});
