import { NextResponse } from "next/server";
import { scopeCheck } from "@/lib/engine";
import type { ScopeCheckRequest } from "@/lib/types";

// Swap engine for Gemini+Zod when backend lands; keep shapes.
export async function POST(req: Request) {
  let body: Partial<ScopeCheckRequest>;
  try {
    body = (await req.json()) as Partial<ScopeCheckRequest>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { confirmedFindings, newMessage } = body;
  if (!Array.isArray(confirmedFindings)) {
    return NextResponse.json({ error: "confirmedFindings must be an array." }, { status: 400 });
  }
  if (typeof newMessage !== "string" || !newMessage.trim()) {
    return NextResponse.json({ error: "newMessage is required." }, { status: 400 });
  }
  if (newMessage.length > 5000) {
    return NextResponse.json({ error: "newMessage must be 5000 characters or fewer." }, { status: 400 });
  }

  try {
    const result = scopeCheck(confirmedFindings, newMessage);
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Scope check failed. Please retry." }, { status: 500 });
  }
}
