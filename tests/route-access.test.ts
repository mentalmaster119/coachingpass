import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  getRouteRedirect,
  isAdminRoutePath,
  isCoachOnlyRoutePath,
} from "../src/lib/route-access.ts";

describe("route-access", () => {
  it("distinguishes /coach/* from /coaching-log and /coaching-quality", () => {
    assert.equal(isCoachOnlyRoutePath("/coach"), true);
    assert.equal(isCoachOnlyRoutePath("/coach/trainees"), true);
    assert.equal(isCoachOnlyRoutePath("/coaching-log"), false);
    assert.equal(isCoachOnlyRoutePath("/coaching-quality"), false);
  });

  it("distinguishes /admin/* from non-admin paths", () => {
    assert.equal(isAdminRoutePath("/admin"), true);
    assert.equal(isAdminRoutePath("/admin/coaching"), true);
    assert.equal(isAdminRoutePath("/administration"), false);
  });

  it("allows trainee access to /coaching-log, /coaching-quality, /bcp, /resources", () => {
    for (const pathname of ["/coaching-log", "/coaching-quality", "/bcp", "/resources", "/dashboard"]) {
      assert.equal(
        getRouteRedirect({
          role: "trainee",
          approvalStatus: "approved",
          onboardingCompleted: true,
          pathname,
        }),
        null,
      );
    }
  });

  it("redirects trainee away from /admin/* and /coach/* to /dashboard", () => {
    assert.equal(
      getRouteRedirect({
        role: "trainee",
        approvalStatus: "approved",
        onboardingCompleted: true,
        pathname: "/admin",
      }),
      "/dashboard",
    );
    assert.equal(
      getRouteRedirect({
        role: "trainee",
        approvalStatus: "approved",
        onboardingCompleted: true,
        pathname: "/coach/trainees",
      }),
      "/dashboard",
    );
  });

  it("redirects admin in preview mode away from /admin/* to /dashboard", () => {
    assert.equal(
      getRouteRedirect({
        role: "admin",
        approvalStatus: "approved",
        onboardingCompleted: true,
        isPreviewMode: true,
        pathname: "/admin/coaching",
      }),
      "/dashboard",
    );
  });

  it("restricts senior_coach to allowed admin review paths", () => {
    assert.equal(
      getRouteRedirect({
        role: "senior_coach",
        approvalStatus: "approved",
        onboardingCompleted: true,
        pathname: "/admin/coaching",
      }),
      null,
    );
    assert.equal(
      getRouteRedirect({
        role: "senior_coach",
        approvalStatus: "approved",
        onboardingCompleted: true,
        pathname: "/admin/users",
      }),
      "/dashboard",
    );
  });

  it("redirects pending or un-onboarded users appropriately", () => {
    assert.equal(
      getRouteRedirect({ role: "trainee", approvalStatus: "pending", pathname: "/dashboard" }),
      "/pending",
    );
    assert.equal(
      getRouteRedirect({
        role: "trainee",
        approvalStatus: "approved",
        onboardingCompleted: false,
        pathname: "/dashboard",
      }),
      "/onboarding",
    );
  });
});
