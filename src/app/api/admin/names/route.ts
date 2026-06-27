import { NextResponse } from "next/server";
import { loadLocalNames, writeLocalNames } from "@/lib/data/store";
import { verifyAdminToken } from "@/lib/admin-auth";

export async function GET() {
  const names = loadLocalNames();
  return NextResponse.json({ names, count: names.length });
}

export async function PUT(request: Request) {
  const auth = request.headers.get("authorization");
  if (!verifyAdminToken(auth)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const names = loadLocalNames();
  const idx = names.findIndex((n) => n.slug === body.slug);
  if (idx === -1) {
    return NextResponse.json({ error: "Name not found" }, { status: 404 });
  }
  names[idx] = { ...names[idx], ...body, meaning: { ...names[idx].meaning, ...body.meaning } };
  writeLocalNames(names);
  return NextResponse.json({ name: names[idx] });
}
