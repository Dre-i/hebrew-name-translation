import { NextResponse } from "next/server";
import { checkAdminCredentials, createAdminToken } from "@/lib/admin-auth";

export async function POST(request: Request) {
  const { email, password } = await request.json();
  if (!checkAdminCredentials(email, password)) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
  return NextResponse.json({ token: createAdminToken(email) });
}
