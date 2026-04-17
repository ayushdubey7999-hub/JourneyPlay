import { NextResponse } from "next/server";

export function jsonResponse<T>(data: T, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export async function readJsonBody<T>(request: Request) {
  return (await request.json()) as T;
}