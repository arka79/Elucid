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

  const { workType, findings, score, risks, questions, conflicts } = body as {
    workType?: string;
    findings?: unknown;
    score?: unknown;
    risks?: unknown;
    questions?: unknown;
    conflicts?: unknown;
  };

  if (!workType || !Array.isArray(findings)) {
    return NextResponse.json({ error: "workType and findings array are required." }, { status: 400 });
  }

  try {
    const sql = getSql();
    const rows = (await sql`
      INSERT INTO saved_briefs (work_type, findings, score, risks, questions, conflicts)
      VALUES (${workType}, ${JSON.stringify(findings)}::jsonb, ${JSON.stringify(score ?? {})}::jsonb, ${JSON.stringify(risks ?? [])}::jsonb, ${JSON.stringify(questions ?? [])}::jsonb, ${JSON.stringify(conflicts ?? [])}::jsonb)
      RETURNING id
    `) as { id: string }[];
    return NextResponse.json({ id: rows[0].id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save brief." }, { status: 500 });
  }
}

export async function GET() {
  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT id, work_type, created_at FROM saved_briefs ORDER BY created_at DESC LIMIT 50
    `) as { id: string; work_type: string; created_at: string }[];
    return NextResponse.json({ briefs: rows }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to list briefs." }, { status: 500 });
  }
}
