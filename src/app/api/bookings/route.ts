import { type NextRequest, NextResponse } from "next/server";

import { getRequestUser } from "@/lib/auth";
import { createBooking, getAllBookings, getBookingsForUser } from "@/lib/store";
import { readJsonBody } from "@/lib/http";

export async function GET(request: NextRequest) {
  const user = await getRequestUser(request.headers);
  const url = new URL(request.url);
  const page = Number(url.searchParams.get("page") ?? "1");
  const pageSize = Number(url.searchParams.get("pageSize") ?? "12");

  if (user.role === "traveler") {
    const bookings = await getBookingsForUser(user.id);
    return NextResponse.json({ bookings, total: bookings.length, page: 1, pageSize: bookings.length || 1 });
  }

  const result = await getAllBookings({ page, pageSize });
  return NextResponse.json({ bookings: result.items, total: result.total, page: result.page, pageSize: result.pageSize });
}

export async function POST(request: NextRequest) {
  const user = await getRequestUser(request.headers);
  const body = await readJsonBody<{ offeringId: string; travelDate: string; passengers: number; userId?: string }>(request);

  try {
    const result = await createBooking({
      userId: body.userId ?? user.id,
      offeringId: body.offeringId,
      travelDate: body.travelDate,
      passengers: body.passengers
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create booking" }, { status: 400 });
  }
}
