import { syncMatches } from "../app/lib/data";

async function main() {
  console.log("Starting initial sync...");
  const result = await syncMatches();
  console.log(`Done! Synced ${result.newMatches} matches.`);
}

main().catch(console.error);
