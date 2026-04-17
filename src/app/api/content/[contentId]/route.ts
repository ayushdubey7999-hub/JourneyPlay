import { NextResponse } from "next/server";

import { getRequestUser } from "@/lib/auth";
import { deleteContentItem, getContentById, updateContentItem } from "@/lib/store";
import { readJsonBody } from "@/lib/http";

export async function GET(_: Request, { params }: { params: Promise<{ contentId: string }> }) {
  const { contentId } = await params;
  const content = await getContentById(contentId);

  if (!content) {
    return NextResponse.json({ error: "Content not found" }, { status: 404 });
  }

  return NextResponse.json({ content });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ contentId: string }> }) {
  const user = await getRequestUser(request.headers);
  if (user.role !== "partner" && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { contentId } = await params;
  const body = await readJsonBody<{
    title?: string;
    genre?: string;
    type?: "movie" | "series" | "sports" | "kids";
    duration?: string;
    maturityRating?: string;
    description?: string;
  }>(request);

  try {
    const content = await updateContentItem(contentId, body);
    return NextResponse.json({ content });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to update content" }, { status: 400 });
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ contentId: string }> }) {
  const user = await getRequestUser(request.headers);
  if (user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { contentId } = await params;

  try {
    await deleteContentItem(contentId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unable to delete content" }, { status: 400 });
  }
}
