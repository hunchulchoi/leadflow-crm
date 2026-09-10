import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import LoginPage from "@/app/login/page";

describe("login page", () => {
  it("shows email, password, and credential-safe sign-in action", () => {
    render(<LoginPage />);
    expect(screen.getByLabelText("이메일")).toBeTruthy();
    expect(screen.getByLabelText("비밀번호")).toBeTruthy();
    expect(screen.getByRole("button", { name: "로그인" })).toBeTruthy();
  });

  it("includes a decorative success-themed business visual behind the sign-in panel", () => {
    const { getByTestId } = render(<LoginPage />);

    expect(getByTestId("login-success-visual").getAttribute("src")).toContain("login-success-businessman.avif");
  });
});
