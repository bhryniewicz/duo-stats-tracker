export interface PlayerInput {
  gameName: string;
  tagLine: string;
  region: string; // e.g. "euw1", "na1", "kr"
}

export interface PlayerAccount {
  puuid: string;
  gameName: string;
  tagLine: string;
}

export interface MatchParticipant {
  puuid: string;
  championName: string;
  champLevel: number;
  kills: number;
  deaths: number;
  assists: number;
  win: boolean;
  totalMinionsKilled: number;
  item0: number;
  item1: number;
  item2: number;
  item3: number;
  item4: number;
  item5: number;
  item6: number;
  summoner1Id: number;
  summoner2Id: number;
  teamId: number;
}

export interface SharedMatch {
  matchId: string;
  gameCreation: number;
  gameDuration: number;
  gameMode: string;
  player1: MatchParticipant;
  player2: MatchParticipant;
  sameTeam: boolean;
  win: boolean; // did they win together (only meaningful if sameTeam)
}

export interface DuoOverview {
  player1: PlayerAccount;
  player2: PlayerAccount;
  totalSharedGames: number;
}

export interface DuoDetails {
  sharedMatches: SharedMatch[];
  totalGames: number;
  wins: number;
  losses: number;
  winRate: number;
  player1Champions: Record<string, { games: number; wins: number }>;
  player2Champions: Record<string, { games: number; wins: number }>;
  duoCombos: DuoCombo[];
  player1Name: string;
  player2Name: string;
}

export interface DuoCombo {
  champion1: string;
  champion2: string;
  games: number;
  wins: number;
  winRate: number;
}

export interface PlayerRank {
  displayName: string;
  tier: string | null;
  rank: string | null;
  lp: number;
  wins: number;
  losses: number;
}
