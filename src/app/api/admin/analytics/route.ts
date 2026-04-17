import { NextResponse } from "next/server";

import { getRequestUser } from "@/lib/auth";
import { getAnalytics } from "@/lib/store";

export async function GET(request: Request) {
  const user = await getRequestUser(request.headers);
  if (user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ analytics: await getAnalytics() });
}
