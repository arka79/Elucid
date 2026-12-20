import { NextResponse } from "next/server";
import { analyse } from "@/lib/engine";
import type { AnalyseRequest, WorkType } from "@/lib/types";

// Swap engine for Gemini+Zod when backend lands; keep shapes.
const WORK_TYPES: WorkType[] = ["video", "graphic", "web", "other"];

export async function POST(req: Request) {
  let body: Partial<AnalyseRequest>;
  try {
    body = (await req.json()) as Partial<AnalyseRequest>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { workType, message } = body;
  if (!workType || !WORK_TYPES.includes(workType)) {
    return NextResponse.json(
      { error: "workType must be one of: video, graphic, web, other." },
      { status: 400 },
    );
  }
  if (typeof message !== "string" || !message.trim()) {
    return NextResponse.json({ error: "message is required." }, { status: 400 });
  }
  if (message.length > 5000) {
    return NextResponse.json({ error: "message must be 5000 characters or fewer." }, { status: 400 });
  }

  try {
    const result = analyse(workType, message);
    return NextResponse.json({ ...result, workType }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Analysis failed. Please retry." }, { status: 500 });
  }
}
