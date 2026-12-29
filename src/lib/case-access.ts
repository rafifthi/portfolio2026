import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { isAdminSession } from "./admin-auth";

/**
 * The password on the case studies. It is checked on the server and the cases'
 * content is only sent once it has been given, so a locked page has nothing to
 * read in its source.
 *
 * Set CASE_PASSWORD in the environment. Without it the site's older default
 * passcode applies, which is readable in the public repository.
 */
export const CASE_COOKIE_NAME = "portfolio_cases";
/** Kept in this server-only file so it never ships in the site's JavaScript. */
export const DEFAULT_PORTFOLIO_PASSCODE = "FIPTHECOIN";
const MAX_AGE = 60 * 60 * 24 * 7;

function casePassword() {
  return process.env.CASE_PASSWORD || DEFAULT_PORTFOLIO_PASSCODE;
}

// Keyed by the password itself, so changing it locks everyone out again.
function sign(value: string) {
  return createHmac("sha256", `${process.env.ADMIN_SESSION_SECRET ?? ""}:${casePassword()}`).update(`cases:${value}`).digest("base64url");
}

function matches(a: string, b: string) {
  const digest = (value: string) => createHmac("sha256", "compare").update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export function verifyCasePassword(password: string) {
  return matches(password, casePassword());
}

export async function grantCaseAccess() {
  const expires = String(Date.now() + MAX_AGE * 1000);
  (await cookies()).set(CASE_COOKIE_NAME, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

/** Whether this visitor may read the cases. The signed-in admin always may. */
export async function hasCaseAccess() {
  const value = (await cookies()).get(CASE_COOKIE_NAME)?.value ?? "";
  const [expires, signature] = value.split(".");
  if (expires && signature && matches(signature, sign(expires)) && Number(expires) > Date.now()) return true;
  return isAdminSession();
}
