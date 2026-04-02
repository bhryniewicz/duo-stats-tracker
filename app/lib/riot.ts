import type { PlayerAccount, MatchParticipant } from "./types";

const API_KEY = process.env.RIOT_API_KEY!;

function getRoutingRegion(region: string): string {
  const map: Record<string, string> = {
    euw1: "europe",
    eun1: "europe",
    tr1: "europe",
    ru: "europe",
    na1: "americas",
    br1: "americas",
    la1: "americas",
    la2: "americas",
    kr: "asia",
    jp1: "asia",
    ph2: "sea",
    sg2: "sea",
    th2: "sea",
    tw2: "sea",
    vn2: "sea",
    oc1: "sea",
  };
  return map[region] || "europe";
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function riotFetch(url: string, retries = 3): Promise<any> {
  const res = await fetch(url, {
    headers: { "X-Riot-Token": API_KEY },
    cache: "no-store",
  });

  console.log(res.url, res.status, "Riot API response");

  if (res.status === 429 && retries > 0) {
    const retryAfter = parseInt(res.headers.get("Retry-After") || "2", 10);
    await sleep(retryAfter * 1000);
    return riotFetch(url, retries - 1);
  }

  if (res.status >= 500 && retries > 0) {
    await sleep(3000);
    return riotFetch(url, retries - 1);
  }

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Riot API error ${res.status}: ${text}`);
  }
  return res.json();
}

export async function getAccount(
  gameName: string,
  tagLine: string,
  region: string,
): Promise<PlayerAccount> {
  const routing = getRoutingRegion(region);
  const data = await riotFetch(
    `https://${routing}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`,
  );

  return {
    puuid: data.puuid,
    gameName: data.gameName,
    tagLine: data.tagLine,
  };
}

export async function getSeasonMatchIds(
  puuid: string,
  region: string,
  startTime?: number,
): Promise<string[]> {
  const routing = getRoutingRegion(region);
  const seasonStart =
    startTime ??
    Math.floor(new Date("2025-01-08T00:00:00Z").getTime() / 1000);
  const allIds: string[] = [];
  let start = 0;
  const pageSize = 100;

  while (true) {
    const ids: string[] = await riotFetch(
      `https://${routing}.api.riotgames.com/lol/match/v5/matches/by-puuid/${puuid}/ids?queue=420&type=ranked&startTime=${seasonStart}&start=${start}&count=${pageSize}`,
    );
    allIds.push(...ids);
    if (ids.length < pageSize) break;
    start += pageSize;
  }

  return allIds;
}

export async function getMatch(matchId: string, region: string) {
  const routing = getRoutingRegion(region);
  return riotFetch(
    `https://${routing}.api.riotgames.com/lol/match/v5/matches/${matchId}`,
  );
}

export function extractParticipant(
  participants: any[],
  puuid: string,
): MatchParticipant {
  const p = participants.find((p: any) => p.puuid === puuid);
  return {
    puuid: p.puuid,
    championName: p.championName,
    champLevel: p.champLevel,
    kills: p.kills,
    deaths: p.deaths,
    assists: p.assists,
    win: p.win,
    totalMinionsKilled: p.totalMinionsKilled,
    item0: p.item0,
    item1: p.item1,
    item2: p.item2,
    item3: p.item3,
    item4: p.item4,
    item5: p.item5,
    item6: p.item6,
    summoner1Id: p.summoner1Id,
    summoner2Id: p.summoner2Id,
    teamId: p.teamId,
  };
}

export async function getRankedStats(
  puuid: string,
  region: string,
): Promise<{
  tier: string;
  rank: string;
  leaguePoints: number;
  wins: number;
  losses: number;
} | null> {
  const entries = await riotFetch(
    `https://${region}.api.riotgames.com/lol/league/v4/entries/by-puuid/${puuid}`,
  );
  const soloQ = entries.find(
    (e: any) => e.queueType === "RANKED_SOLO_5x5",
  );
  if (!soloQ) return null;
  return {
    tier: soloQ.tier,
    rank: soloQ.rank,
    leaguePoints: soloQ.leaguePoints,
    wins: soloQ.wins,
    losses: soloQ.losses,
  };
}

export { sleep };
