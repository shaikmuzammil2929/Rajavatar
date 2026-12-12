import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { name: "320px", width: 320, height: 640 },
  { name: "375px", width: 375, height: 812 },
  { name: "430px", width: 430, height: 932 },
  { name: "768px", width: 768, height: 1024 },
  { name: "1280px", width: 1280, height: 800 },
  { name: "1440px", width: 1440, height: 900 },
];

const ROLE_ACCOUNTS = [
  { role: "Managing Director 1", username: "md1", expectedUrl: "/dashboard/md" },
  { role: "Managing Director 2", username: "md2", expectedUrl: "/dashboard/md" },
  { role: "Accounts Manager", username: "accounts_mgr", expectedUrl: "/dashboard/accounts-manager" },
  { role: "Accountant", username: "accountant", expectedUrl: "/dashboard/accountant" },
  { role: "Project Head / Project Executive", username: "project_head", expectedUrl: "/dashboard/project-head" },
  { role: "Project Engineer", username: "project_eng", expectedUrl: "/dashboard/project-engineer" },
  { role: "Site Supervisor", username: "site_sup", expectedUrl: "/dashboard/site-supervisor" },
  { role: "Procurement Executive", username: "procurement", expectedUrl: "/dashboard/procurement" },
  { role: "Delivery Executive", username: "delivery", expectedUrl: "/dashboard/delivery" },
  { role: "HR Administrator", username: "hr_admin", expectedUrl: "/dashboard/hr" },
  { role: "Sales Executive", username: "sales", expectedUrl: "/dashboard/sales" },
  { role: "Marketing Executive", username: "marketing", expectedUrl: "/dashboard/marketing" },
  { role: "Office Assistant", username: "office_asst", expectedUrl: "/dashboard/office-assistant" },
  { role: "Driver", username: "driver", expectedUrl: "/dashboard/driver" },
  { role: "Contractor", username: "contractor", expectedUrl: "/dashboard/contractor" },
  { role: "General Employee", username: "employee", expectedUrl: "/dashboard/employee" },
];

test("Login page renders cleanly across mobile & desktop viewports with zero horizontal overflow", async ({ page }) => {
  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("/login");
    await expect(page.getByText("Login to Your Account")).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow, `Horizontal overflow detected at ${vp.name}`).toBe(false);
  }
});

test("Fill Dev Test Credentials button logs in and opens related role page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/login");
  await page.getByRole("button", { name: "Fill Dev Test Credentials" }).click();
  await page.getByRole("button", { name: "Login", exact: true }).click();
  await page.waitForURL("**/dashboard/md");
  await expect(page.getByText("Total Projects")).toBeVisible();
});

test("Role mismatch is rejected by backend RBAC", async ({ page }) => {
  await page.goto("/login");
  await page.getByTestId("role-selector-trigger").click();
  await page.getByRole("button", { name: /Managing Director 1/i }).click();
  await page.getByPlaceholder("Enter Username, Email or Mobile").fill("employee");
  await page.getByPlaceholder("Enter Password").fill("Password@123");
  await page.getByRole("button", { name: "Login", exact: true }).click();
  await expect(page.getByText(/Role mismatch/i)).toBeVisible();
});

test("MD 1 full workflow: Dashboard, Projects, Project Details, Approvals, Finance, Procurement, Employees, Reports", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/login");
  await page.getByTestId("role-selector-trigger").click();
  await page.getByRole("button", { name: /Managing Director 1/i }).click();
  await page.getByPlaceholder("Enter Username, Email or Mobile").fill("md1");
  await page.getByPlaceholder("Enter Password").fill("Password@123");
  await page.getByRole("button", { name: "Login", exact: true }).click();

  await page.waitForURL("**/dashboard/md");
  await expect(page.getByText("Total Projects")).toBeVisible();

  for (const route of ["/projects", "/approvals", "/finance", "/procurement", "/employees", "/reports", "/tasks", "/more"]) {
    await page.goto(route);
    await expect(page.locator("header")).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow, `Horizontal overflow on ${route}`).toBe(false);
  }
});

test("All 16 roles login via Fill Dev Test Credentials, persist session on refresh, and logout", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const acc of ROLE_ACCOUNTS) {
    await page.goto("/login");
    await page.getByTestId("role-selector-trigger").click();
    await page.getByPlaceholder("Search Role...").fill(acc.role);
    await page.getByRole("button", { name: new RegExp(acc.role, "i") }).first().click();
    await page.getByRole("button", { name: "Fill Dev Test Credentials" }).click();
    await expect(page.getByPlaceholder("Enter Username, Email or Mobile")).toHaveValue(acc.username);
    await expect(page.getByPlaceholder("Enter Password")).toHaveValue("Password@123");
    await page.getByRole("button", { name: "Login", exact: true }).click();
    await page.waitForURL(`**${acc.expectedUrl}`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow, `Horizontal overflow for role ${acc.role}`).toBe(false);

    // Reload and verify session persists
    await page.reload();
    await expect(page).toHaveURL(new RegExp(acc.expectedUrl));

    // Logout and verify protected route redirects back to /login
    await page.evaluate(() => fetch("/api/auth/logout", { method: "POST" }));
    await page.goto(acc.expectedUrl);
    await page.waitForURL("**/login");
  }
});
