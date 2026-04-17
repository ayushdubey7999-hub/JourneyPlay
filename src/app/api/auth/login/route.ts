import { NextResponse, type NextRequest } from "next/server";

import { authenticateUser, buildManusLoginUrl } from "@/lib/auth";
import { readJsonBody } from "@/lib/http";

export function GET(request: NextRequest) {
  const loginUrl = buildManusLoginUrl();
  if (loginUrl) {
    return NextResponse.redirect(loginUrl, { status: 302 });
  }

  const redirectUrl = new URL("/login", request.url);
  redirectUrl.searchParams.set("error", "External Manus auth is not configured for this environment.");
  return NextResponse.redirect(redirectUrl, { status: 302 });
}

export async function POST(request: NextRequest) {
  const body = await readJsonBody<{ email?: string; password?: string }>(request);
  if (!body.email || !body.password) {
    return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
  }

  const result = await authenticateUser(body.email, body.password);
  if (!result) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const safeUser = { ...result.user };
  delete (safeUser as { password?: string }).password;
  return NextResponse.json({ token: result.token, user: safeUser });
}
