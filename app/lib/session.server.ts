import { auth } from "~/lib/auth.server";
import { redirect } from "react-router";

export async function requireSession(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });
  if (!session) throw redirect("/login");
  return session;
}

export async function requireSessionWith2FA(request: Request) {
  const session = await requireSession(request);
  if (!session.user.twoFactorEnabled) {
    throw redirect("/2fa/setup");
  }
  return session;
}

export async function redirectIfAuthenticated(request: Request) {
  const session = await auth.api.getSession({
    headers: request.headers,
  });
  if (session) {
    if (!session.user.twoFactorEnabled) throw redirect("/2fa/setup");
    throw redirect("/dashboard");
  }
}
