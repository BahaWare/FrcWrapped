import { NextRequest, NextResponse } from "next/server";
import type { Award, EventSimple, MatchSimple, Team, TeamMedia, WrappedData } from "@/lib/types";

const TBA_BASE = "https://www.thebluealliance.com/api/v3";

async function tba<T>(path: string, key: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${TBA_BASE}${path}`, {
      headers: { "X-TBA-Auth-Key": key },
      next: { revalidate: 3600 },
    });
  } catch (error) {
    console.error("[wrapped] TBA network error", path, error);
    throw error;
  }

  if (response.status === 404) throw new Error("TEAM_NOT_FOUND");
  if (response.status === 401 || response.status === 403) throw new Error("AUTH_FAILED");
  if (!response.ok) {
    console.error("[wrapped] TBA response error", path, response.status);
    throw new Error(`TBA_${response.status}`);
  }
  return response.json() as Promise<T>;
}

function summarize(team: Team, matches: MatchSimple[], events: EventSimple[], awards: Award[], media: TeamMedia[], year: number): WrappedData {
  const played = matches
    .filter((match) => match.alliances.red.score >= 0 && match.alliances.blue.score >= 0)
    .sort((a, b) => (a.actual_time ?? a.time ?? 0) - (b.actual_time ?? b.time ?? 0));
  const partners = new Map<string, number>();
  let wins = 0;
  let losses = 0;
  let ties = 0;
  let currentStreak = 0;
  let winStreak = 0;
  let points = 0;
  let highScore = 0;
  let playoffMatches = 0;

  for (const match of played) {
    const color = match.alliances.red.team_keys.includes(team.key) ? "red" : "blue";
    const alliance = match.alliances[color];
    const won = match.winning_alliance === color;
    const tied = match.winning_alliance === "";

    points += Math.max(0, alliance.score);
    highScore = Math.max(highScore, alliance.score);
    if (match.comp_level !== "qm") playoffMatches += 1;

    if (won) {
      wins += 1;
      currentStreak += 1;
      winStreak = Math.max(winStreak, currentStreak);
    } else {
      if (tied) ties += 1;
      else losses += 1;
      currentStreak = 0;
    }

    for (const partner of alliance.team_keys) {
      if (partner !== team.key) partners.set(partner, (partners.get(partner) ?? 0) + 1);
    }
  }

  const [topPartner, topPartnerMatches = 0] = [...partners.entries()].sort((a, b) => b[1] - a[1])[0] ?? [null, 0];
  const banners = awards.filter((award) => /winner|champion/i.test(award.name)).length;
  const avatarData = media.find((item) => item.type === "avatar")?.details?.base64Image;

  return {
    team,
    year,
    avatar: avatarData ? `data:image/png;base64,${avatarData}` : null,
    events: events.sort((a, b) => a.start_date.localeCompare(b.start_date)),
    awards,
    stats: {
      matches: played.length,
      wins,
      losses,
      ties,
      winRate: played.length ? Math.round((wins / played.length) * 100) : 0,
      playoffMatches,
      avgScore: played.length ? Math.round(points / played.length) : 0,
      highScore,
      winStreak,
      uniquePartners: partners.size,
      topPartner: topPartner ? topPartner.replace("frc", "") : null,
      topPartnerMatches,
      banners,
    },
  };
}

export async function GET(request: NextRequest) {
  const teamNumber = request.nextUrl.searchParams.get("team")?.replace(/\D/g, "");
  const year = Number(request.nextUrl.searchParams.get("year"));
  const key = process.env.TBA_AUTH_KEY;

  if (!key) return NextResponse.json({ error: "TBA API key is not configured." }, { status: 500 });
  if (!teamNumber || !Number.isInteger(year) || year < 1992 || year > new Date().getFullYear()) {
    return NextResponse.json({ error: "Enter a valid team number and season." }, { status: 400 });
  }

  const teamKey = `frc${teamNumber}`;
  try {
    const [team, events, matches, awards, media] = await Promise.all([
      tba<Team>(`/team/${teamKey}`, key),
      tba<EventSimple[]>(`/team/${teamKey}/events/${year}/simple`, key),
      tba<MatchSimple[]>(`/team/${teamKey}/matches/${year}/simple`, key),
      tba<Award[]>(`/team/${teamKey}/awards/${year}`, key),
      tba<TeamMedia[]>(`/team/${teamKey}/media/${year}`, key),
    ]);
    return NextResponse.json(summarize(team, matches, events, awards, media, year));
  } catch (error) {
    const message = error instanceof Error ? error.message : "UNKNOWN";
    if (message === "TEAM_NOT_FOUND") return NextResponse.json({ error: "We couldn't find that team." }, { status: 404 });
    if (message === "AUTH_FAILED") return NextResponse.json({ error: "The TBA API key is invalid." }, { status: 502 });
    return NextResponse.json({ error: "TBA is taking a pit stop. Try again shortly." }, { status: 502 });
  }
}
