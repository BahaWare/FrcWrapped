export type Team = {
  key: string;
  team_number: number;
  nickname: string;
  name: string;
  city: string | null;
  state_prov: string | null;
  country: string | null;
  rookie_year: number | null;
};

export type EventSimple = {
  key: string;
  name: string;
  event_type: number;
  start_date: string;
  end_date: string;
  city: string | null;
  state_prov: string | null;
  country: string | null;
};

export type MatchSimple = {
  key: string;
  comp_level: string;
  set_number: number;
  match_number: number;
  winning_alliance: "red" | "blue" | "";
  time: number | null;
  actual_time: number | null;
  alliances: {
    red: { score: number; team_keys: string[] };
    blue: { score: number; team_keys: string[] };
  };
};

export type Award = {
  name: string;
  award_type: number;
  event_key: string;
  recipient_list: Array<{ team_key: string | null; awardee: string | null }>;
};

export type TeamMedia = {
  type: string;
  details?: { base64Image?: string };
};

export type WrappedData = {
  team: Team;
  year: number;
  avatar: string | null;
  events: EventSimple[];
  awards: Award[];
  stats: {
    matches: number;
    wins: number;
    losses: number;
    ties: number;
    winRate: number;
    playoffMatches: number;
    avgScore: number;
    highScore: number;
    winStreak: number;
    uniquePartners: number;
    topPartner: string | null;
    topPartnerMatches: number;
    banners: number;
  };
};
