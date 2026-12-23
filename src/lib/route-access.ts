export type AppRole = "trainee" | "senior_coach" | "admin" | "admin3";

const SENIOR_COACH_ALLOWED_ADMIN_PATHS = [
  "/admin/education",
  "/admin/coaching",
  "/admin/coaching-analysis",
  "/admin/coaching-quality",
  "/admin/bcp",
  "/admin/mentor-coaching",
  "/admin/certification",
  "/admin/feedback",
  "/admin/resources",
] as const;

const ADMIN3_ALLOWED_ADMIN_PATHS = [
  "/admin/coaching",
  "/admin/bcp",
  "/admin/mentor-coaching",
  "/admin/resources",
  "/admin/feedback",
] as const;

export function isAdminRoutePath(pathname: string): boolean {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

export function isCoachOnlyRoutePath(pathname: string): boolean {
  return pathname === "/coach" || pathname.startsWith("/coach/");
}

/**
 * Determine whether the current user should be redirected based on role, preview mode, and path.
 * Returns null if access is allowed.
 */
export function getRouteRedirect(params: {
  role: AppRole | string;
  approvalStatus?: string;
  onboardingCompleted?: boolean;
  isPreviewMode?: boolean;
  pathname: string;
}): string | null {
  const { role, approvalStatus, onboardingCompleted, isPreviewMode, pathname } = params;

  if (approvalStatus === "pending" || approvalStatus === "rejected") {
    return pathname === "/pending" ? null : "/pending";
  }

  if (approvalStatus === "approved" && onboardingCompleted === false) {
    return pathname === "/onboarding" ? null : "/onboarding";
  }

  const isAdminRoute = isAdminRoutePath(pathname);
  const isCoachOnlyRoute = isCoachOnlyRoutePath(pathname);

  // Trainees cannot access /admin/* or /coach/* (must NOT block /coaching-log or /coaching-quality)
  if (role === "trainee" && (isAdminRoute || isCoachOnlyRoute)) {
    return "/dashboard";
  }

  // Admin / admin3 in preview mode should not stay on /admin/*
  if ((role === "admin" || role === "admin3") && isPreviewMode && isAdminRoute) {
    return "/dashboard";
  }

  // Senior coaches can only access designated review / analysis admin paths
  if (role === "senior_coach" && isAdminRoute) {
    const isAllowed = SENIOR_COACH_ALLOWED_ADMIN_PATHS.some((p) => pathname.startsWith(p));
    if (!isAllowed) {
      return "/dashboard";
    }
  }

  // Admin3 restricted path checks
  if (role === "admin3" && isAdminRoute) {
    const isAllowed = ADMIN3_ALLOWED_ADMIN_PATHS.some((p) => pathname.startsWith(p));
    if (!isAllowed) {
      return "/admin/coaching";
    }
  }

  return null;
}
