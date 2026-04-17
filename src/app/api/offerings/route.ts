import { type NextRequest, NextResponse } from "next/server";

import { getRequestUser } from "@/lib/auth";
import { createOffering, listOfferingsPaged } from "@/lib/store";
import { readJsonBody } from "@/lib/http";

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const q = url.searchParams.get("q") ?? "";
  const mode = (url.searchParams.get("mode") ?? "") as "train" | "bus" | "hotel" | "";
  const partnerId = url.searchParams.get("partnerId") ?? "";
  const page = Number(url.searchParams.get("page") ?? "1");
  const pageSize = Number(url.searchParams.get("pageSize") ?? "12");

  const result = await listOfferingsPaged({
    query: q,
    mode: mode || undefined,
    partnerId: partnerId || undefined,
    page,
    pageSize
  });

  return NextResponse.json({ offerings: result.items, total: result.total, page: result.page, pageSize: result.pageSize });
}

export async function POST(request: NextRequest) {
  const user = await getRequestUser(request.headers);
  if (user.role !== "partner" && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await readJsonBody<{
    partnerId: string;
    title: string;
    travelMode: "train" | "bus" | "hotel";
    origin: string;
    destination: string;
    departure: string;
    duration: string;
    price: number;
    rating?: number;
    availableSeats: number;
    tags?: string[];
    bundleName: string;
    includesOttHours: number;
  }>(request);

  try {
    const offering = await createOffering({
      ...body,
      rating: body.rating ?? 4.5,
      tags: body.tags ?? []
    });

    return NextResponse.json({ offering }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to create offering" }, { status: 400 });
  }
}
