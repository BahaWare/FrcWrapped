"use client";

import Image from "next/image";
import { CSSProperties, FormEvent, TouchEvent, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Download, ExternalLink, Instagram, LoaderCircle, Sparkles, Trophy, Volume2, VolumeX } from "lucide-react";
import type { WrappedData } from "@/lib/types";

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: CURRENT_YEAR - 1991 }, (_, index) => CURRENT_YEAR - index);

type Slide = {
  eyebrow: string;
  title: React.ReactNode;
  copy: string;
  metric?: string;
  metricLabel?: string;
  accent: "lime" | "violet" | "coral" | "sky" | "gold";
  awards?: Array<{ name: string; event: string }>;
  showAvatar?: boolean;
};

function location(team: WrappedData["team"]) {
  return [team.city, team.state_prov, team.country].filter(Boolean).join(", ");
}

type TeamPersona = { title: string; reason: string; score: number };

function getTeamPersona(data: WrappedData): TeamPersona {
  const { stats, awards, events, team, year } = data;
  const awardText = awards.map((award) => award.name).join(" ").toLowerCase();
  const rookieSeason = team.rookie_year !== null && year - team.rookie_year <= 1;
  const peakRatio = stats.avgScore > 0 ? stats.highScore / stats.avgScore : 0;
  const candidates: TeamPersona[] = [
    {
      title: "The Impact Engine",
      reason: "Your season stood out for leadership, inspiration, and the impact made beyond the field.",
      score: (/impact|chairman|leadership|inspir|gracious|dean's list/.test(awardText) ? 72 : 0) + awards.length * 3,
    },
    {
      title: "The Hardware Hunter",
      reason: `You turned strong performances into ${awards.length} piece${awards.length === 1 ? "" : "s"} of season hardware.`,
      score: awards.length * 15 + stats.banners * 18,
    },
    {
      title: "The Clutch Circuit",
      reason: `${stats.playoffMatches} playoff matches and a ${stats.winStreak}-win streak made pressure look programmable.`,
      score: stats.playoffMatches * 3.2 + stats.winStreak * 4 + stats.winRate / 6,
    },
    {
      title: "The Momentum Machine",
      reason: `Your hottest run linked ${stats.winStreak} wins together and kept the season moving forward.`,
      score: stats.winStreak * 7 + stats.winRate / 5,
    },
    {
      title: "The Alliance Architect",
      reason: `You built chemistry across ${stats.uniquePartners} alliance partners and kept collaboration at the center.`,
      score: stats.uniquePartners / 1.8 + stats.topPartnerMatches * 2.5,
    },
    {
      title: "The Road Warrior",
      reason: `${events.length} events and ${stats.matches} matches turned your season into a full-scale tour.`,
      score: events.length * 11 + stats.matches / 4,
    },
    {
      title: "The Scoreboard Storm",
      reason: `A peak score of ${stats.highScore} showed how loud your alliance could get when everything clicked.`,
      score: stats.winRate / 3 + Math.min(peakRatio, 2.5) * 10,
    },
    {
      title: "The Rookie Spark",
      reason: "A young team, a fearless season, and the kind of energy that makes the whole program brighter.",
      score: rookieSeason ? 76 + stats.matches / 5 : -1,
    },
  ];

  return candidates
    .map((candidate, index) => ({ ...candidate, score: candidate.score + ((team.team_number * (index + 3)) % 7) / 10 }))
    .sort((a, b) => b.score - a.score)[0];
}

function createSlides(data: WrappedData): Slide[] {
  const { stats, team, events, awards, year } = data;
  const persona = getTeamPersona(data);
  const eventNames = events.slice(0, 3).map((event) => event.name).join(" • ");
  const eventLookup = new Map(events.map((event) => [event.key, event.name]));
  return [
    {
      eyebrow: `${year} SEASON REWIND`,
      title: <>This was <em>your</em> season.</>,
      copy: `${team.nickname || team.name} showed up, powered on, and made it count.`,
      metric: `#${team.team_number}`,
      metricLabel: location(team) || "FIRST Robotics Competition",
      accent: "lime",
      showAvatar: true,
    },
    {
      eyebrow: "YOUR SEASON PERSONA",
      title: <>Meet <em>{persona.title}.</em></>,
      copy: persona.reason,
      metric: String(stats.winStreak || stats.playoffMatches || stats.matches),
      metricLabel: stats.winStreak ? "wins in your hottest streak" : stats.playoffMatches ? "playoff appearances" : "matches that shaped the persona",
      accent: "coral",
    },
    {
      eyebrow: "THE JOURNEY",
      title: <>You went <em>places.</em></>,
      copy: eventNames || "Your next arena is waiting.",
      metric: String(events.length),
      metricLabel: events.length === 1 ? "event attended" : "events attended",
      accent: "sky",
    },
    {
      eyebrow: "MATCH MODE",
      title: <>You kept the field <em>busy.</em></>,
      copy: `${stats.wins} wins, ${stats.losses} losses${stats.ties ? `, ${stats.ties} ties` : ""}. Every match added a line to the story.`,
      metric: String(stats.matches),
      metricLabel: "matches played",
      accent: "violet",
    },
    {
      eyebrow: "THE HIT RATE",
      title: <>Winning looked <em>good</em> on you.</>,
      copy: stats.winStreak > 1 ? `At your hottest, you chained ${stats.winStreak} wins in a row.` : "You fought for every point, right down to the buzzer.",
      metric: `${stats.winRate}%`,
      metricLabel: "season win rate",
      accent: "coral",
    },
    {
      eyebrow: "SCOREBOARD ENERGY",
      title: <>Your biggest number was <em>loud.</em></>,
      copy: `Your alliances averaged ${stats.avgScore} points across the season.`,
      metric: String(stats.highScore),
      metricLabel: "highest alliance score",
      accent: "lime",
    },
    {
      eyebrow: "BETTER TOGETHER",
      title: <>Your alliance network <em>grew.</em></>,
      copy: stats.topPartner ? `Team ${stats.topPartner} shared the field with you most — ${stats.topPartnerMatches} matches together.` : "The best partnerships are still ahead.",
      metric: String(stats.uniquePartners),
      metricLabel: "unique alliance partners",
      accent: "sky",
    },
    {
      eyebrow: "HARDWARE CHECK",
      title: awards.length ? <>You brought home <em>more</em> than memories.</> : <>The real trophy was the <em>impact.</em></>,
      copy: awards.length ? "Every award tells a story of engineering, teamwork, and impact." : `${stats.playoffMatches} playoff matches. Countless lessons. One unforgettable season.`,
      metric: String(awards.length),
      metricLabel: awards.length === 1 ? "award earned" : "awards earned",
      accent: "gold",
      awards: awards.map((award) => ({ name: award.name, event: eventLookup.get(award.event_key) ?? award.event_key })),
    },
    {
      eyebrow: `${year} • TEAM ${team.team_number}`,
      title: <>Built to compete.<br /><em>Made to inspire.</em></>,
      copy: `${stats.matches} matches • ${stats.wins} wins • ${events.length} events • ${awards.length} awards`,
      metric: team.nickname || `Team ${team.team_number}`,
      metricLabel: "Made by FRC 9077 • The Crown",
      accent: "lime",
      showAvatar: true,
    },
  ];
}

function pickLogoColor(avatar: string, onColor: (color: string) => void) {
  const image = new window.Image();
  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 48;
    canvas.height = 48;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;
    context.drawImage(image, 0, 0, 48, 48);
    const pixels = context.getImageData(0, 0, 48, 48).data;
    const buckets = new Map<string, { score: number; r: number; g: number; b: number; count: number }>();

    for (let index = 0; index < pixels.length; index += 4) {
      if (pixels[index + 3] < 180) continue;
      const r = pixels[index];
      const g = pixels[index + 1];
      const b = pixels[index + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const saturation = max ? (max - min) / max : 0;
      const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      if (saturation < 0.32 || luminance < 0.16 || luminance > 0.92) continue;
      const key = `${Math.round(r / 32)}-${Math.round(g / 32)}-${Math.round(b / 32)}`;
      const bucket = buckets.get(key) ?? { score: 0, r: 0, g: 0, b: 0, count: 0 };
      bucket.score += saturation * (1 - Math.abs(luminance - 0.58));
      bucket.r += r;
      bucket.g += g;
      bucket.b += b;
      bucket.count += 1;
      buckets.set(key, bucket);
    }

    const winner = [...buckets.values()].sort((a, b) => b.score - a.score)[0];
    if (!winner) return;
    let r = Math.round(winner.r / winner.count);
    let g = Math.round(winner.g / winner.count);
    let b = Math.round(winner.b / winner.count);
    const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    if (luminance < 0.42) {
      const lift = (0.42 - luminance) * 1.4;
      r = Math.round(r + (255 - r) * lift);
      g = Math.round(g + (255 - g) * lift);
      b = Math.round(b + (255 - b) * lift);
    }
    onColor(`rgb(${r} ${g} ${b})`);
  };
  image.src = avatar;
}

function loadCanvasImage(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });
}

function fitText(context: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (context.measureText(text).width <= maxWidth) return text;
  let shortened = text;
  while (shortened.length > 3 && context.measureText(`${shortened}…`).width > maxWidth) shortened = shortened.slice(0, -1);
  return `${shortened}…`;
}

async function createPosterBlob(data: WrappedData, accent: string) {
  const persona = getTeamPersona(data);
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported.");

  const gradient = ctx.createLinearGradient(0, 0, 1080, 1920);
  gradient.addColorStop(0, accent);
  gradient.addColorStop(0.52, "#17131f");
  gradient.addColorStop(1, "#08080a");
  ctx.fillStyle = "#09090b";
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.globalAlpha = 0.72;
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(970, 160, 610, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.16;
  ctx.strokeStyle = "#f6f4ed";
  ctx.lineWidth = 3;
  for (const radius of [290, 410, 540]) {
    ctx.beginPath();
    ctx.arc(930, 250, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const [firstLogo, teamLogo] = await Promise.all([
    loadCanvasImage("/first-horizontal-color.png"),
    data.avatar ? loadCanvasImage(data.avatar).catch(() => null) : Promise.resolve(null),
  ]);

  ctx.fillStyle = "#f6f4ed";
  ctx.fillRect(66, 50, 272, 94);
  ctx.drawImage(firstLogo, 82, 66, 240, 62);
  ctx.strokeStyle = "rgba(246,244,237,.38)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(364, 70);
  ctx.lineTo(364, 128);
  ctx.stroke();
  ctx.fillStyle = "#f6f4ed";
  ctx.font = "800 30px Arial";
  ctx.letterSpacing = "5px";
  ctx.fillText("REWIND", 396, 108);
  ctx.textAlign = "right";
  ctx.font = "700 20px Arial";
  ctx.letterSpacing = "2px";
  ctx.fillStyle = "rgba(246,244,237,.76)";
  ctx.fillText("MAKE YOUR OWN AT", 1000, 103);
  ctx.textAlign = "left";
  ctx.letterSpacing = "0px";

  if (teamLogo) {
    ctx.fillStyle = "#f6f4ed";
    ctx.beginPath();
    ctx.roundRect(78, 208, 164, 164, 34);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(92, 222, 136, 136, 24);
    ctx.clip();
    ctx.drawImage(teamLogo, 92, 222, 136, 136);
    ctx.restore();
  }

  ctx.fillStyle = accent;
  ctx.font = "900 148px Arial";
  ctx.fillText(`#${data.team.team_number}`, teamLogo ? 278 : 78, 332);
  ctx.fillStyle = "#f6f4ed";
  ctx.font = "800 63px Arial";
  const teamName = fitText(ctx, data.team.nickname || data.team.name, 920);
  ctx.fillText(teamName, 78, 464);
  ctx.font = "700 23px Arial";
  ctx.fillStyle = "rgba(246,244,237,.72)";
  ctx.fillText(`${data.year} SEASON • ${location(data.team).toUpperCase() || "FIRST ROBOTICS COMPETITION"}`, 80, 514);
  ctx.fillStyle = accent;
  ctx.font = "800 18px Arial";
  ctx.letterSpacing = "2px";
  ctx.fillText(`SEASON PERSONA • ${persona.title.toUpperCase()}`, 80, 550);
  ctx.letterSpacing = "0px";

  ctx.strokeStyle = "rgba(246,244,237,.35)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(80, 580);
  ctx.lineTo(1000, 580);
  ctx.stroke();

  const metrics = [
    [data.stats.matches, "MATCHES"],
    [`${data.stats.winRate}%`, "WIN RATE"],
    [data.events.length, "EVENTS"],
    [data.awards.length, "AWARDS"],
  ];
  metrics.forEach(([value, label], index) => {
    const x = 80 + index * 246;
    const y = 682;
    ctx.fillStyle = index === 0 || index === 3 ? accent : "#f6f4ed";
    ctx.font = "900 76px Arial";
    ctx.fillText(String(value), x, y);
    ctx.fillStyle = "rgba(246,244,237,.65)";
    ctx.font = "700 19px Arial";
    ctx.letterSpacing = "2px";
    ctx.fillText(String(label), x, y + 37);
  });
  ctx.letterSpacing = "0px";

  ctx.fillStyle = "rgba(246,244,237,.76)";
  ctx.font = "700 20px Arial";
  const partnerText = data.stats.topPartner ? `TOP PARTNER #${data.stats.topPartner}` : "ALLIANCE READY";
  ctx.fillText(`${data.stats.playoffMatches} PLAYOFF MATCHES  •  ${data.stats.winStreak} WIN STREAK  •  ${data.stats.uniquePartners} PARTNERS  •  ${partnerText}`, 80, 774);

  ctx.fillStyle = "#f6f4ed";
  ctx.font = "900 58px Arial";
  ctx.fillText(data.awards.length ? "THE HARDWARE SHELF" : "A SEASON TO REMEMBER", 78, 838);
  ctx.fillStyle = accent;
  ctx.font = "700 22px Arial";
  ctx.letterSpacing = "4px";
  ctx.fillText(`${data.awards.length} AWARDS EARNED`, 80, 886);
  ctx.letterSpacing = "0px";

  const visibleAwards = data.awards.slice(0, 12);
  const columns = visibleAwards.length > 1 ? 2 : 1;
  const rows = Math.max(1, Math.ceil(visibleAwards.length / columns));
  const cardWidth = columns === 2 ? 448 : 920;
  const cardGap = 22;
  const cardHeight = Math.min(118, Math.floor((740 - (rows - 1) * cardGap) / rows));
  const awardsTop = 934;

  if (visibleAwards.length) {
    visibleAwards.forEach((award, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const x = 80 + column * (cardWidth + 24);
      const y = awardsTop + row * (cardHeight + cardGap);
      ctx.fillStyle = "rgba(6,6,8,.82)";
      ctx.fillRect(x, y, cardWidth, cardHeight);
      ctx.strokeStyle = accent;
      ctx.globalAlpha = 0.55;
      ctx.strokeRect(x, y, cardWidth, cardHeight);
      ctx.globalAlpha = 1;
      ctx.fillStyle = accent;
      ctx.font = "700 27px Arial";
      ctx.fillText("★", x + 22, y + 41);
      ctx.fillStyle = "#f6f4ed";
      ctx.font = "700 23px Arial";
      ctx.fillText(fitText(ctx, award.name, cardWidth - 78), x + 62, y + 39);
      ctx.fillStyle = "rgba(246,244,237,.66)";
      ctx.font = "500 17px Arial";
      const eventName = data.events.find((event) => event.key === award.event_key)?.name ?? award.event_key;
      ctx.fillText(fitText(ctx, eventName, cardWidth - 78), x + 62, y + Math.min(73, cardHeight - 18));
    });
  } else {
    ctx.fillStyle = "rgba(246,244,237,.78)";
    ctx.font = "600 34px Arial";
    ctx.fillText("Every match. Every lesson. Every moment mattered.", 80, 986);
  }

  if (data.awards.length > visibleAwards.length) {
    ctx.fillStyle = accent;
    ctx.font = "700 18px Arial";
    ctx.fillText(`+ ${data.awards.length - visibleAwards.length} MORE IN THE FULL REWIND`, 80, 1698);
  }

  let contentCursor = visibleAwards.length
    ? awardsTop + rows * cardHeight + Math.max(0, rows - 1) * cardGap + 44
    : 1040;

  if (data.events.length && contentCursor < 1390) {
    ctx.fillStyle = "#f6f4ed";
    ctx.font = "900 38px Arial";
    ctx.fillText("SEASON TOUR", 80, contentCursor);
    contentCursor += 28;

    const tourEvents = data.events.slice(0, 3);
    const tourGap = 18;
    const tourWidth = Math.floor((920 - (tourEvents.length - 1) * tourGap) / tourEvents.length);
    const tourHeight = 132;
    tourEvents.forEach((event, index) => {
      const x = 80 + index * (tourWidth + tourGap);
      ctx.fillStyle = "rgba(246,244,237,.055)";
      ctx.fillRect(x, contentCursor, tourWidth, tourHeight);
      ctx.strokeStyle = "rgba(246,244,237,.24)";
      ctx.strokeRect(x, contentCursor, tourWidth, tourHeight);
      ctx.fillStyle = accent;
      ctx.font = "800 16px Arial";
      ctx.letterSpacing = "2px";
      ctx.fillText(event.start_date.slice(5).replace("-", "/"), x + 18, contentCursor + 28);
      ctx.letterSpacing = "0px";
      ctx.fillStyle = "#f6f4ed";
      ctx.font = "700 20px Arial";
      ctx.fillText(fitText(ctx, event.name, tourWidth - 36), x + 18, contentCursor + 62);
      ctx.fillStyle = "rgba(246,244,237,.58)";
      ctx.font = "500 16px Arial";
      const eventPlace = [event.city, event.state_prov].filter(Boolean).join(", ");
      ctx.fillText(fitText(ctx, eventPlace || event.country || "FRC EVENT", tourWidth - 36), x + 18, contentCursor + 96);
    });
    contentCursor += tourHeight + 48;
  }

  let lowerCursor = contentCursor;
  if (contentCursor < 1580) {
    ctx.fillStyle = "#f6f4ed";
    ctx.font = "900 38px Arial";
    ctx.fillText("SEASON DNA", 80, contentCursor);
    contentCursor += 28;

    const dna = [
      [data.stats.avgScore, "AVG ALLIANCE SCORE"],
      [data.stats.highScore, "PEAK ALLIANCE SCORE"],
      [data.stats.playoffMatches, "PLAYOFF MATCHES"],
      [data.stats.uniquePartners, "ALLIANCE PARTNERS"],
    ];
    const dnaGap = 16;
    const dnaWidth = Math.floor((920 - dnaGap * 3) / 4);
    const dnaHeight = Math.min(132, 1690 - contentCursor);
    dna.forEach(([value, label], index) => {
      const x = 80 + index * (dnaWidth + dnaGap);
      ctx.fillStyle = index % 2 ? "rgba(246,244,237,.055)" : accent;
      ctx.globalAlpha = index % 2 ? 1 : 0.18;
      ctx.fillRect(x, contentCursor, dnaWidth, dnaHeight);
      ctx.globalAlpha = 1;
      ctx.fillStyle = index % 2 ? "#f6f4ed" : accent;
      ctx.font = "900 48px Arial";
      ctx.fillText(String(value), x + 16, contentCursor + 57);
      ctx.fillStyle = "rgba(246,244,237,.66)";
      ctx.font = "700 13px Arial";
      ctx.letterSpacing = "1px";
      ctx.fillText(String(label), x + 16, contentCursor + 91);
      ctx.letterSpacing = "0px";
    });
    lowerCursor = contentCursor + dnaHeight;
  }

  if (lowerCursor < 1660) {
    const recapTop = lowerCursor + 30;
    const recapHeight = Math.min(178, 1700 - recapTop);
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.16;
    ctx.fillRect(80, recapTop, 920, recapHeight);
    ctx.globalAlpha = 1;
    ctx.fillStyle = accent;
    ctx.font = "800 15px Arial";
    ctx.letterSpacing = "3px";
    ctx.fillText("THE SEASON IN ONE LINE", 106, recapTop + 34);
    ctx.letterSpacing = "0px";
    ctx.fillStyle = "#f6f4ed";
    ctx.font = "900 38px Arial";
    ctx.fillText(`${data.stats.wins} WINS  •  ${data.events.length} EVENTS  •  ${data.awards.length} AWARDS`, 106, recapTop + 87);
    ctx.fillStyle = "rgba(246,244,237,.68)";
    ctx.font = "600 18px Arial";
    const recapLocation = data.events.map((event) => event.city).filter(Boolean).slice(0, 3).join(" → ");
    ctx.fillText(fitText(ctx, `${persona.title} • ${recapLocation || `${data.team.nickname || data.team.name} made every match count.`}`, 860), 106, recapTop + 128);
  }

  ctx.fillStyle = "#f6f4ed";
  ctx.font = "800 30px Arial";
  ctx.fillText("BUILT TO COMPETE. MADE TO INSPIRE.", 80, 1798);
  ctx.fillStyle = accent;
  ctx.font = "800 24px Arial";
  ctx.fillText("THECROWN9077.COM/WRAPPED", 80, 1844);
  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(246,244,237,.56)";
  ctx.font = "500 18px Arial";
  ctx.fillText("DATA POWERED BY THE BLUE ALLIANCE", 1000, 1839);
  ctx.textAlign = "left";

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("Poster could not be created.")), "image/png");
  });
}

function savePoster(blob: Blob, data: WrappedData) {
  const anchor = document.createElement("a");
  anchor.download = `frc-${data.team.team_number}-${data.year}-rewind.png`;
  anchor.href = URL.createObjectURL(blob);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
}

export default function Home() {
  const [team, setTeam] = useState("");
  const [year, setYear] = useState(Math.min(CURRENT_YEAR, 2026));
  const [data, setData] = useState<WrappedData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [slide, setSlide] = useState(0);
  const [teamColor, setTeamColor] = useState("#d7ff32");
  const [shareNotice, setShareNotice] = useState("");
  const [posterPreview, setPosterPreview] = useState("");
  const [musicOn, setMusicOn] = useState(false);
  const touchStart = useRef<number | null>(null);
  const posterBlob = useRef<Blob | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const musicTimer = useRef<number | null>(null);
  const musicStep = useRef(0);
  const slides = useMemo(() => data ? createSlides(data) : [], [data]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlTeam = params.get("team");
    const urlYear = Number(params.get("year"));
    // URL state only exists after hydration; sync it into the controlled form once.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (urlTeam) setTeam(urlTeam);
    if (urlYear >= 1992 && urlYear <= CURRENT_YEAR) setYear(urlYear);
  }, []);

  useEffect(() => {
    if (!data?.avatar) return;
    pickLogoColor(data.avatar, setTeamColor);
  }, [data?.avatar]);

  useEffect(() => {
    if (data) window.scrollTo(0, 0);
  }, [data, slide]);

  useEffect(() => {
    if (!data || !slides.length) return;
    function handleStoryKeys(event: KeyboardEvent) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setSlide((current) => Math.min(slides.length - 1, current + 1));
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        setSlide((current) => Math.max(0, current - 1));
      }
    }
    window.addEventListener("keydown", handleStoryKeys);
    return () => window.removeEventListener("keydown", handleStoryKeys);
  }, [data, slides.length]);

  useEffect(() => {
    posterBlob.current = null;
    if (!data) return;
    let active = true;
    let previewUrl = "";
    createPosterBlob(data, teamColor)
      .then((blob) => {
        if (!active) return;
        posterBlob.current = blob;
        previewUrl = URL.createObjectURL(blob);
        setPosterPreview(previewUrl);
      })
      .catch(() => { posterBlob.current = null; });
    return () => {
      active = false;
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [data, teamColor]);

  useEffect(() => () => {
    if (musicTimer.current !== null) window.clearInterval(musicTimer.current);
    if (audioContext.current) void audioContext.current.close();
  }, []);

  function playMusicBeat(context: AudioContext, destination: AudioNode) {
    const melody = [261.63, 329.63, 392, 493.88, 440, 349.23, 293.66, 392];
    const frequency = melody[musicStep.current % melody.length];
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    oscillator.type = musicStep.current % 2 ? "triangle" : "sine";
    oscillator.frequency.setValueAtTime(frequency, now);
    envelope.gain.setValueAtTime(0.0001, now);
    envelope.gain.exponentialRampToValueAtTime(0.28, now + 0.035);
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
    oscillator.connect(envelope).connect(destination);
    oscillator.start(now);
    oscillator.stop(now + 0.75);

    if (musicStep.current % 4 === 0) {
      const bass = context.createOscillator();
      const bassEnvelope = context.createGain();
      bass.type = "sine";
      bass.frequency.setValueAtTime(frequency / 2, now);
      bassEnvelope.gain.setValueAtTime(0.0001, now);
      bassEnvelope.gain.exponentialRampToValueAtTime(0.22, now + 0.05);
      bassEnvelope.gain.exponentialRampToValueAtTime(0.0001, now + 1.35);
      bass.connect(bassEnvelope).connect(destination);
      bass.start(now);
      bass.stop(now + 1.4);
    }
    musicStep.current += 1;
  }

  async function startMusic() {
    if (audioContext.current) return;
    const context = new AudioContext();
    const master = context.createGain();
    master.gain.setValueAtTime(0.32, context.currentTime);
    master.connect(context.destination);
    audioContext.current = context;
    musicStep.current = 0;
    await context.resume();
    playMusicBeat(context, master);
    musicTimer.current = window.setInterval(() => playMusicBeat(context, master), 620);
    setMusicOn(true);
  }

  async function toggleMusic() {
    if (!musicOn) {
      await startMusic();
      return;
    }
    if (musicTimer.current !== null) window.clearInterval(musicTimer.current);
    musicTimer.current = null;
    if (audioContext.current) await audioContext.current.close();
    audioContext.current = null;
    setMusicOn(false);
  }

  function finishSwipe(event: TouchEvent<HTMLElement>) {
    if (touchStart.current === null || !slides.length) return;
    const distance = touchStart.current - event.changedTouches[0].clientX;
    touchStart.current = null;
    if (Math.abs(distance) < 48) return;
    if (distance > 0) setSlide((current) => Math.min(slides.length - 1, current + 1));
    else setSlide((current) => Math.max(0, current - 1));
  }

  async function loadWrapped(event: FormEvent) {
    event.preventDefault();
    if (!team.trim()) return;
    if (!musicOn) void startMusic();
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/wrapped?team=${encodeURIComponent(team)}&year=${year}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Something went wrong.");
      setData(result);
      setSlide(0);
      setTeamColor("#d7ff32");
      setShareNotice("");
      setPosterPreview("");
      window.history.replaceState(null, "", `?team=${team.replace(/\D/g, "")}&year=${year}`);
      window.scrollTo(0, 0);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function getPoster() {
    if (!data) throw new Error("No season data.");
    if (posterBlob.current) return posterBlob.current;
    const blob = await createPosterBlob(data, teamColor);
    posterBlob.current = blob;
    return blob;
  }

  async function downloadPoster() {
    if (!data) return;
    const blob = await getPoster();
    savePoster(blob, data);
  }

  async function sharePoster() {
    if (!data) return;
    try {
      const blob = posterBlob.current ?? await getPoster();
      const file = new File([blob], `frc-${data.team.team_number}-${data.year}-rewind.png`, { type: "image/png" });
      const shareData = {
        files: [file],
        title: `${data.team.nickname} — ${data.year} FRC Rewind`,
        text: `Team ${data.team.team_number}'s ${data.year} season • Make yours at thecrown9077.com/wrapped\n\nDon't forget to mention us: @9077thecrown`,
      };

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share(shareData);
        setShareNotice("Poster sent — choose Instagram Stories and don't forget to mention @9077thecrown.");
      } else {
        savePoster(blob, data);
        setShareNotice("Poster downloaded. Add it to your Story and don't forget to mention @9077thecrown.");
      }
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setShareNotice("Sharing isn't available here. Download it, add it to Instagram, and mention @9077thecrown.");
    }
  }

  function returnHome() {
    setData(null);
    setTeam("");
    setSlide(0);
    setShareNotice("");
    window.history.replaceState(null, "", window.location.pathname);
    window.scrollTo(0, 0);
  }

  if (data) {
    const current = slides[slide];
    const isLast = slide === slides.length - 1;
    return (
      <main
        className={`story story--${current.accent}`}
        style={{ "--team-accent": teamColor } as CSSProperties}
        onTouchStart={(event) => { touchStart.current = event.touches[0].clientX; }}
        onTouchEnd={finishSwipe}
      >
        <div className="noise" />
        <header className="story-nav">
          <button className="brand brand--button" onClick={returnHome} aria-label="Back home">
            <Image className="first-logo" src="/first-horizontal.png" width={112} height={28} alt="FIRST" priority />
            <span className="rewind-word">REWIND</span>
          </button>
          <div className="progress" aria-label={`Slide ${slide + 1} of ${slides.length}`}>
            {slides.map((_, index) => <span key={index} className={index <= slide ? "active" : ""} />)}
          </div>
          <div className="story-nav-meta">
            <button className="audio-toggle" onClick={toggleMusic} aria-label={musicOn ? "Turn background music off" : "Turn background music on"} title={musicOn ? "Music off" : "Music on"}>
              {musicOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>
            <span className="slide-count">{String(slide + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
          </div>
        </header>

        <button className="tap-zone tap-zone--left" aria-label="Previous slide" onClick={() => setSlide(Math.max(0, slide - 1))} disabled={slide === 0} />
        <button className="tap-zone tap-zone--right" aria-label="Next slide" onClick={() => setSlide(Math.min(slides.length - 1, slide + 1))} disabled={isLast} />

        <section className={`story-content ${isLast ? "story-content--summary" : current.awards ? "story-content--awards" : ""}`} key={slide}>
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          {isLast ? (
            <div className="final-poster-stage">
              {posterPreview ? (
                <Image
                  className="final-poster-image"
                  src={posterPreview}
                  width={1080}
                  height={1920}
                  alt={`${data.team.nickname || data.team.name} ${data.year} season poster`}
                  unoptimized
                  priority
                />
              ) : (
                <div className="poster-loading" role="status"><LoaderCircle className="spin" /> Preparing your poster…</div>
              )}
              {shareNotice && <p className="share-notice" role="status">{shareNotice}</p>}
            </div>
          ) : (
            <>
              <p className="eyebrow">{current.eyebrow}</p>
              <div className="story-grid">
                <div>
                  {current.showAvatar && data.avatar && (
                    <div className="team-avatar"><Image src={data.avatar} width={72} height={72} alt={`${data.team.nickname} logo`} unoptimized /></div>
                  )}
                  <h1>{current.title}</h1>
                  <p className="story-copy">{current.copy}</p>
                  {!!current.awards?.length && (
                    <div className="award-list" aria-label="Awards earned">
                      {current.awards.map((award, index) => (
                        <article className="award-card" key={`${award.name}-${award.event}-${index}`}>
                          <Trophy size={18} aria-hidden="true" />
                          <div><strong>{award.name}</strong><span>{award.event}</span></div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
                <div className="big-stat">
                  {current.accent === "gold" && <Trophy size={44} strokeWidth={1.5} />}
                  <strong>{current.metric}</strong>
                  <span>{current.metricLabel}</span>
                </div>
              </div>
            </>
          )}
        </section>

        <footer className={`story-footer ${isLast ? "story-footer--final" : ""}`}>
          <p>Make your own at thecrown9077.com/wrapped · Data by <a href={`https://www.thebluealliance.com/team/${data.team.team_number}/${data.year}`} target="_blank">The Blue Alliance <ExternalLink size={13} /></a></p>
          <div className="story-actions">
            {isLast && <button className="icon-button" onClick={downloadPoster} title="Download poster" aria-label="Download poster"><Download size={20} /></button>}
            {isLast && <button className="share-button" onClick={sharePoster}><Instagram size={18} /><span>Share image<small>Mention @9077thecrown</small></span></button>}
            <button className="arrow-button" aria-label="Previous slide" onClick={() => setSlide(Math.max(0, slide - 1))} disabled={slide === 0}><ArrowLeft /></button>
            <button className="arrow-button arrow-button--next" aria-label={isLast ? "Replay story" : "Next slide"} onClick={() => isLast ? setSlide(0) : setSlide(slide + 1)}>
              {isLast ? <Sparkles /> : <ArrowRight />}
            </button>
          </div>
        </footer>
      </main>
    );
  }

  return (
    <main className="landing">
      <div className="noise" />
      <header className="nav">
        <a className="brand" href="#">
          <Image className="first-logo" src="/first-horizontal.png" width={112} height={28} alt="FIRST" priority />
          <span className="rewind-word">REWIND</span>
        </a>
        <div className="nav-actions">
          <span className="nav-note">MAKE YOUR OWN AT THECROWN9077.COM/WRAPPED</span>
          <button className="audio-toggle" onClick={toggleMusic} aria-label={musicOn ? "Turn background music off" : "Turn background music on"} title={musicOn ? "Music off" : "Music on"}>
            {musicOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>
      </header>

      <section className="hero">
        <div className="hero-art" aria-hidden="true">
          <div className="disc disc-one"><span>01</span></div>
          <div className="disc disc-two"><span>∞</span></div>
          <div className="disc disc-three"><span>FRC</span></div>
          <div className="spark spark-one">✦</div>
          <div className="spark spark-two">✦</div>
        </div>
        <div className="hero-copy">
          <p className="kicker"><span /> YOUR SEASON. YOUR STORY.</p>
          <h1>Relive the<br />runs. <em>Rewind</em><br />the season.</h1>
          <p className="lede">Turn any FRC team&apos;s season into a story worth sharing — the matches, the milestones, and the moments in between.</p>

          <form className="team-form" onSubmit={loadWrapped}>
            <label>
              <span>TEAM NUMBER</span>
              <div className="input-shell">
                <b>#</b>
                <input inputMode="numeric" pattern="[0-9]*" placeholder="9077" value={team} onChange={(event) => setTeam(event.target.value.replace(/\D/g, ""))} autoComplete="off" name="frc-team-number" aria-label="FRC team number" />
              </div>
            </label>
            <label>
              <span>SEASON</span>
              <select value={year} onChange={(event) => setYear(Number(event.target.value))} aria-label="Season">
                {YEARS.map((item) => <option value={item} key={item}>{item}</option>)}
              </select>
            </label>
            <button type="submit" disabled={loading || !team}>
              {loading ? <LoaderCircle className="spin" /> : <>Make my Rewind <ArrowRight size={20} /></>}
            </button>
          </form>
          {error && <p className="form-error" role="alert">{error}</p>}
          <p className="fine-print">Free forever. No sign-up. Powered by The Blue Alliance.</p>
          <p className="maker-credit">Made by <a href="https://www.instagram.com/9077thecrown/" target="_blank" rel="noreferrer">The Crown #9077 <Instagram size={13} /></a></p>
        </div>
      </section>

      <footer className="landing-footer">
        <span>SCROLL TO START <ArrowRight size={15} /></span>
        <span>MADE BY THE CROWN #9077 · CELEBRATING EVERY TEAM, EVERY STORY.</span>
      </footer>
    </main>
  );
}
