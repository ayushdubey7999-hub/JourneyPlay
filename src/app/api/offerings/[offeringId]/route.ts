import { NextResponse } from "next/server";

import { getRequestUser } from "@/lib/auth";
import { deleteOffering, getOfferingById, updateOffering } from "@/lib/store";
import { readJsonBody } from "@/lib/http";

export async function GET(_: Request, { params }: { params: Promise<{ offeringId: string }> }) {
  const { offeringId } = await params;
  const offering = await getOfferingById(offeringId);

  if (!offering) {
    return NextResponse.json({ error: "Offering not found" }, { status: 404 });
  }

  return NextResponse.json({ offering });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ offeringId: string }> }) {
  const user = await getRequestUser(request.headers);
  if (user.role !== "partner" && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { offeringId } = await params;
  const body = await readJsonBody<{
    title?: string;
    travelMode?: "train" | "bus" | "hotel";
    origin?: string;
    destination?: string;
    departure?: string;
    duration?: string;
    price?: number;
    rating?: number;
    availableSeats?: number;
    tags?: string[];
    bundleName?: string;
    includesOttHours?: number;
  }>(request);

  try {
    const offering = await updateOffering(offeringId, body);
    return NextResponse.json({ offering });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update offering" }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ offeringId: string }> }) {
  const user = await getRequestUser(request.headers);
  if (user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { offeringId } = await params;

  try {
    await deleteOffering(offeringId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to delete offering" }, { status: 400 });
  }
}
