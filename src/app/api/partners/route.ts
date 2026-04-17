import { type NextRequest, NextResponse } from "next/server";

import { getRequestUser } from "@/lib/auth";
import { createPartner, getPartners, updatePartner } from "@/lib/store";
import { readJsonBody } from "@/lib/http";

export async function GET() {
  return NextResponse.json({ partners: await getPartners() });
}

export async function POST(request: NextRequest) {
  const user = await getRequestUser(request.headers);
  if (user.role !== "partner" && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await readJsonBody<{
    id?: string;
    ownerUserId?: string;
    name?: string;
    payoutAccount?: string;
    commissionRate?: number;
    status?: "active" | "pending";
  }>(request);

  try {
    if (body.id) {
      return NextResponse.json({ partner: await updatePartner(body.id, body) });
    }

    return NextResponse.json(
      {
        partner: await createPartner({
          ownerUserId: body.ownerUserId ?? user.id,
          name: body.name ?? "New partner",
          payoutAccount: body.payoutAccount ?? "acct_new_partner",
          commissionRate: body.commissionRate ?? 10,
          status: body.status
        })
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to save partner" }, { status: 400 });
  }
}
