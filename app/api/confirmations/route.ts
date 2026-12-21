import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

const rateLimit = new Map<string, { count: number; reset: number }>();
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimit.get(ip);
  if (!entry || now > entry.reset) {
    rateLimit.set(ip, { count: 1, reset: now + 60_000 });
    return true;
  }
  if (entry.count >= 30) return false;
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

  const { briefId, answers } = body as { briefId?: string; answers?: unknown };

  if (!briefId || typeof answers === "undefined") {
    return NextResponse.json({ error: "briefId and answers are required." }, { status: 400 });
  }

  try {
    const sql = getSql();
    const rows = (await sql`
      INSERT INTO confirmations (brief_id, answers)
      VALUES (${briefId}, ${JSON.stringify(answers)}::jsonb)
      RETURNING id
    `) as { id: string }[];
    return NextResponse.json({ id: rows[0].id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save confirmation." }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const briefId = searchParams.get("briefId");
  if (!briefId) {
    return NextResponse.json({ error: "briefId query param is required." }, { status: 400 });
  }
  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT id, brief_id, answers, created_at FROM confirmations WHERE brief_id = ${briefId} ORDER BY created_at DESC
    `) as { id: string; brief_id: string; answers: unknown; created_at: string }[];
    return NextResponse.json({ confirmations: rows }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to load confirmations." }, { status: 500 });
  }
}
