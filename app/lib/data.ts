import { cacheLife } from "next/cache";
import { supabase } from "./supabase";
import {
  getAccount,
  getSeasonMatchIds,
  getMatch,
  extractParticipant,
  getRankedStats,
  sleep,
} from "./riot";
import type {
  SharedMatch,
  DuoCombo,
  DuoOverview,
  DuoDetails,
  PlayerRank,
} from "./types";

// Player config
const PLAYERS = {
  player1: { gameName: "Cambodgan", tagLine: "EUNE", region: "eun1" },
  player2Accounts: [
    { gameName: "soloq worm", tagLine: "rel", region: "eun1" },
    { gameName: "fatirl", tagLine: "LOW9", region: "eun1" },
  ],
};

// Display info (no API calls needed)
const PLAYER1_DISPLAY = { puuid: "", gameName: "Cambodgan", tagLine: "EUNE" };
const PLAYER2_DISPLAY = {
  puuid: "",
  gameName: "soloq worm / fatirl",
  tagLine: "rel / LOW9",
};

const SYNC_COOLDOWN_MS = 5 * 60 * 1000; // 5 minutes between syncs

// Read cached matches from Supabase (instant)
async function getCachedMatches(): Promise<SharedMatch[]> {
  const { data, error } = await supabase
    .from("matches")
    .select("*")
    .order("game_creation", { ascending: false });

  if (error) throw error;

  return (data ?? []).map((row: any) => ({
    matchId: row.match_id,
    gameCreation: row.game_creation,
    gameDuration: row.game_duration,
    gameMode: row.game_mode,
    player1: row.player1,
    player2: row.player2,
    sameTeam: row.same_team,
    win: row.duo_win,
  }));
}

// Check if we need to sync
async function shouldSync(): Promise<boolean> {
  const { data } = await supabase
    .from("sync_status")
    .select("last_synced_at")
    .eq("id", 1)
    .single();

  if (!data) return true;

  const lastSynced = new Date(data.last_synced_at).getTime();
  return Date.now() - lastSynced > SYNC_COOLDOWN_MS;
}

// Sync new matches from Riot API into Supabase
export async function syncMatches(
  force = false,
): Promise<{ newMatches: number }> {
  if (!force) {
    const needsSync = await shouldSync();
    if (!needsSync) return { newMatches: 0 };
  }

  // Get the latest match timestamp we have stored
  const { data: syncData } = await supabase
    .from("sync_status")
    .select("last_match_timestamp")
    .eq("id", 1)
    .single();

  const lastTimestamp = syncData?.last_match_timestamp ?? 0;

  // Fetch accounts
  const [player1, ...player2Accounts] = await Promise.all([
    getAccount(
      PLAYERS.player1.gameName,
      PLAYERS.player1.tagLine,
      PLAYERS.player1.region,
    ),
    ...PLAYERS.player2Accounts.map((p) =>
      getAccount(p.gameName, p.tagLine, p.region),
    ),
  ]);

  // Fetch match IDs starting after last stored match
  const startTime =
    lastTimestamp > 0
      ? Math.floor(lastTimestamp / 1000) // gameCreation is in ms, API wants seconds
      : Math.floor(new Date("2025-01-08T00:00:00Z").getTime() / 1000);

  const [p1MatchIds, ...p2MatchIdArrays] = await Promise.all([
    getSeasonMatchIds(player1.puuid, "eun1", startTime),
    ...player2Accounts.map((p) => getSeasonMatchIds(p.puuid, "eun1", startTime)),
  ]);

  // Find shared match IDs and which p2 account played each
  const matchToP2Puuid = new Map<string, string>();
  for (const [i, p2Ids] of p2MatchIdArrays.entries()) {
    const p2Set = new Set(p2Ids);
    for (const id of p1MatchIds) {
      if (p2Set.has(id) && !matchToP2Puuid.has(id)) {
        matchToP2Puuid.set(id, player2Accounts[i].puuid);
      }
    }
  }

  // Always sync ranks
  await syncRanks(player1, player2Accounts);

  // Filter out matches we already have
  const candidateIds = [...matchToP2Puuid.keys()];
  if (candidateIds.length === 0) {
    await supabase
      .from("sync_status")
      .update({ last_synced_at: new Date().toISOString() })
      .eq("id", 1);
    return { newMatches: 0 };
  }

  const { data: existing } = await supabase
    .from("matches")
    .select("match_id")
    .in("match_id", candidateIds);

  const existingSet = new Set((existing ?? []).map((r: any) => r.match_id));
  const newMatchIds = candidateIds.filter((id) => !existingSet.has(id));

  if (newMatchIds.length === 0) {
    await supabase
      .from("sync_status")
      .update({ last_synced_at: new Date().toISOString() })
      .eq("id", 1);
    return { newMatches: 0 };
  }

  // Fetch match details in batches
  const BATCH_SIZE = 10;
  const BATCH_DELAY_MS = 3000;
  const rows: any[] = [];
  let maxTimestamp = lastTimestamp;

  for (let i = 0; i < newMatchIds.length; i += BATCH_SIZE) {
    const batch = newMatchIds.slice(i, i + BATCH_SIZE);
    const results = await Promise.all(
      batch.map((id) => getMatch(id, "eun1")),
    );

    for (let j = 0; j < batch.length; j++) {
      const match = results[j];
      const p2Puuid = matchToP2Puuid.get(batch[j])!;
      const p1 = extractParticipant(match.info.participants, player1.puuid);
      const p2 = extractParticipant(match.info.participants, p2Puuid);
      const sameTeam = p1.teamId === p2.teamId;

      rows.push({
        match_id: match.metadata.matchId,
        game_creation: match.info.gameCreation,
        game_duration: match.info.gameDuration,
        game_mode: match.info.gameMode,
        player1: p1,
        player2: p2,
        p2_puuid: p2Puuid,
        same_team: sameTeam,
        duo_win: sameTeam ? p1.win : false,
      });

      if (match.info.gameCreation > maxTimestamp) {
        maxTimestamp = match.info.gameCreation;
      }
    }

    if (i + BATCH_SIZE < newMatchIds.length) {
      await sleep(BATCH_DELAY_MS);
    }
  }

  // Insert into Supabase
  const { error } = await supabase.from("matches").insert(rows);
  if (error) throw error;

  // Update sync status
  await supabase
    .from("sync_status")
    .update({
      last_match_timestamp: maxTimestamp,
      last_synced_at: new Date().toISOString(),
    })
    .eq("id", 1);

  return { newMatches: rows.length };
}

async function syncRanks(
  player1: { puuid: string; gameName: string },
  player2Accounts: { puuid: string; gameName: string }[],
) {
  const allPlayers = [player1, ...player2Accounts];

  for (const player of allPlayers) {
    try {
      const ranked = await getRankedStats(player.puuid, "eun1");

      await supabase.from("ranks").upsert({
        puuid: player.puuid,
        display_name: player.gameName,
        tier: ranked?.tier ?? null,
        rank: ranked?.rank ?? null,
        lp: ranked?.leaguePoints ?? 0,
        wins: ranked?.wins ?? 0,
        losses: ranked?.losses ?? 0,
        updated_at: new Date().toISOString(),
      });
    } catch (e) {
      console.error(`Failed to sync rank for ${player.gameName}:`, e);
    }
  }
}

// Read overview from Supabase (cached)
export async function getDuoOverview(): Promise<DuoOverview> {
  "use cache";
  cacheLife("hours");
  const { count } = await supabase
    .from("matches")
    .select("*", { count: "exact", head: true })
    .eq("same_team", true);

  return {
    player1: PLAYER1_DISPLAY,
    player2: PLAYER2_DISPLAY,
    totalSharedGames: count ?? 0,
  };
}

// Read full details from Supabase (cached)
export async function getDuoDetails(): Promise<DuoDetails> {
  "use cache";
  cacheLife("hours");
  const matches = await getCachedMatches();
  const sameTeamGames = matches.filter((m) => m.sameTeam);
  const wins = sameTeamGames.filter((m) => m.win).length;
  const losses = sameTeamGames.length - wins;

  const player1Champions: Record<string, { games: number; wins: number }> = {};
  const player2Champions: Record<string, { games: number; wins: number }> = {};
  const comboMap: Record<string, { games: number; wins: number }> = {};

  for (const match of sameTeamGames) {
    const c1 = match.player1.championName;
    if (!player1Champions[c1]) player1Champions[c1] = { games: 0, wins: 0 };
    player1Champions[c1].games++;
    if (match.win) player1Champions[c1].wins++;

    const c2 = match.player2.championName;
    if (!player2Champions[c2]) player2Champions[c2] = { games: 0, wins: 0 };
    player2Champions[c2].games++;
    if (match.win) player2Champions[c2].wins++;

    const key = `${c1}|${c2}`;
    if (!comboMap[key]) comboMap[key] = { games: 0, wins: 0 };
    comboMap[key].games++;
    if (match.win) comboMap[key].wins++;
  }

  const duoCombos: DuoCombo[] = Object.entries(comboMap)
    .map(([key, stats]) => {
      const [champion1, champion2] = key.split("|");
      return {
        champion1,
        champion2,
        games: stats.games,
        wins: stats.wins,
        winRate: stats.games > 0 ? (stats.wins / stats.games) * 100 : 0,
      };
    })
    .sort((a, b) => b.games - a.games);

  return {
    sharedMatches: matches,
    totalGames: sameTeamGames.length,
    wins,
    losses,
    winRate: sameTeamGames.length > 0 ? (wins / sameTeamGames.length) * 100 : 0,
    player1Champions,
    player2Champions,
    duoCombos,
    player1Name: PLAYER1_DISPLAY.gameName,
    player2Name: PLAYER2_DISPLAY.gameName,
  };
}

// Read ranks from Supabase (cached)
export async function getRanks(): Promise<PlayerRank[]> {
  "use cache";
  cacheLife("hours");
  const { data, error } = await supabase
    .from("ranks")
    .select("*")
    .order("display_name");

  if (error) throw error;

  return (data ?? []).map((row: any) => ({
    displayName: row.display_name,
    tier: row.tier,
    rank: row.rank,
    lp: row.lp,
    wins: row.wins,
    losses: row.losses,
  }));
}
