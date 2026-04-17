import { type NextRequest, NextResponse } from "next/server";

import { getRequestUser } from "@/lib/auth";
import { getAllSessions, getSessionsForUser } from "@/lib/store";

export async function GET(request: NextRequest) {
  const user = await getRequestUser(request.headers);
  const url = new URL(request.url);
  const page = Number(url.searchParams.get("page") ?? "1");
  const pageSize = Number(url.searchParams.get("pageSize") ?? "12");
  const status = url.searchParams.get("status") as "active" | "expired" | "scheduled" | null;

  if (user.role === "traveler") {
    const sessions = await getSessionsForUser(user.id);
    return NextResponse.json({ sessions, total: sessions.length, page: 1, pageSize: sessions.length || 1 });
  }

  const result = await getAllSessions({ page, pageSize, status: status ?? undefined });
  return NextResponse.json({ sessions: result.items, total: result.total, page: result.page, pageSize: result.pageSize });
}
