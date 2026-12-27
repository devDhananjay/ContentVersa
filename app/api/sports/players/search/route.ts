import { NextResponse } from "next/server";
import { searchPlayers, sportsApiErrorMessage } from "@/lib/sports/data";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const teamParam = searchParams.get("team");
  const teamId = teamParam === null ? undefined : Number(teamParam);
  if (teamId !== undefined && (!Number.isSafeInteger(teamId) || teamId <= 0)) {
    return NextResponse.json({ error: "Invalid team ID", data: [] }, { status: 400 });
  }
  if (q.length < 2 && teamId === undefined) {
    return NextResponse.json({ data: [] });
  }

  try {
    const data = await searchPlayers(q, teamId);
    return NextResponse.json({ data });
  } catch (err) {
    return NextResponse.json(
      { error: sportsApiErrorMessage(err), data: [] },
      { status: 502 }
    );
  }
}
