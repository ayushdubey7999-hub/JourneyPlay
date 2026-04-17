import { NextResponse, type NextRequest } from "next/server";

import { getRequestUser } from "@/lib/auth";
import { extendSession } from "@/lib/store";
import { readJsonBody } from "@/lib/http";

export async function POST(request: NextRequest, { params }: { params: Promise<{ sessionId: string }> }) {
  const user = await getRequestUser(request.headers);
  if (user.role !== "admin" && user.role !== "traveler") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { sessionId } = await params;
  const body = await readJsonBody<{ minutes?: number }>(request);

  try {
    const session = await extendSession(sessionId, body.minutes ?? 30);
    return NextResponse.json({ session });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to extend session" }, { status: 400 });
  }
}
