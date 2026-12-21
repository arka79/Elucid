import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT id, work_type, findings, score, risks, questions, conflicts, created_at
      FROM saved_briefs WHERE id = ${id}
    `) as { id: string; work_type: string; findings: unknown; score: unknown; risks: unknown; questions: unknown; conflicts: unknown; created_at: string }[];
    if (!rows.length) {
      return NextResponse.json({ error: "Brief not found." }, { status: 404 });
    }
    return NextResponse.json(rows[0], { status: 200 });
  } catch {
    return NextResponse.json({ error: "Failed to load brief." }, { status: 500 });
  }
}
