import { NextResponse } from "next/server";
import { scopeCheck } from "@/lib/engine";
import { ScopeCheckRequestSchema, type ScopeCheckRequest } from "@/lib/validate";

const rateLimit = new Map<string, { count: number; reset: number }>();
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimit.get(ip);
  if (!entry || now > entry.reset) {
    rateLimit.set(ip, { count: 1, reset: now + 60_000 });
    return true;
  }
  if (entry.count >= 20) return false;
  entry.count++;
  return true;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "unknown";
  if (!checkRateLimit(ip)) {
    return NextResponse.json({ error: "Too many requests. Please retry later." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = ScopeCheckRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request. confirmedFindings must be an array and newMessage must be 1-5000 chars." },
      { status: 400 },
    );
  }

  const { confirmedFindings, newMessage } = parsed.data;

  try {
    const result = scopeCheck(confirmedFindings, newMessage);
    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Scope check failed. Please retry." }, { status: 500 });
  }
}
