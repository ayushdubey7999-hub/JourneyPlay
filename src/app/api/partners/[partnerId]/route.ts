import { NextResponse } from "next/server";

import { getRequestUser } from "@/lib/auth";
import { deletePartner, getPartnerById, updatePartner } from "@/lib/store";
import { readJsonBody } from "@/lib/http";

export async function GET(_: Request, { params }: { params: Promise<{ partnerId: string }> }) {
  const { partnerId } = await params;
  const partner = await getPartnerById(partnerId);

  if (!partner) {
    return NextResponse.json({ error: "Partner not found" }, { status: 404 });
  }

  return NextResponse.json({ partner });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ partnerId: string }> }) {
  const user = await getRequestUser(request.headers);
  if (user.role !== "partner" && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { partnerId } = await params;
  const body = await readJsonBody<{ name?: string; payoutAccount?: string; commissionRate?: number; status?: "active" | "pending" }>(request);

  try {
    const partner = await updatePartner(partnerId, body);
    return NextResponse.json({ partner });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update partner" }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ partnerId: string }> }) {
  const user = await getRequestUser(request.headers);
  if (user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { partnerId } = await params;

  try {
    await deletePartner(partnerId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to delete partner" }, { status: 400 });
  }
}
