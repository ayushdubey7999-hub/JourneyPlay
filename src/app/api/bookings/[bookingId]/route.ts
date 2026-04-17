import { NextResponse } from "next/server";

import { getRequestUser } from "@/lib/auth";
import { getBookingById, getOfferingById, getSessionById, updateBooking, deleteBooking } from "@/lib/store";
import { readJsonBody } from "@/lib/http";

export async function GET(_: Request, { params }: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await params;
  const booking = await getBookingById(bookingId);
  if (!booking) {
    return NextResponse.json({ error: "Booking not found" }, { status: 404 });
  }

  return NextResponse.json({
    booking,
    offering: await getOfferingById(booking.offeringId),
    session: booking.sessionId ? await getSessionById(booking.sessionId) : undefined
  });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ bookingId: string }> }) {
  const user = await getRequestUser(request.headers);
  if (user.role !== "admin" && user.role !== "partner") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { bookingId } = await params;
  const body = await readJsonBody<{ travelDate?: string; passengers?: number; status?: "confirmed" | "pending" | "cancelled" }>(request);

  try {
    const booking = await updateBooking(bookingId, body);
    return NextResponse.json({ booking });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update booking" }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ bookingId: string }> }) {
  const user = await getRequestUser(request.headers);
  if (user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { bookingId } = await params;
  try {
    await deleteBooking(bookingId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to delete booking" }, { status: 400 });
  }
}
