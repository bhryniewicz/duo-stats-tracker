"use server";

import { syncMatches } from "./data";
import { revalidatePath } from "next/cache";

export async function triggerSync(
  force = false,
): Promise<{ newMatches: number }> {
  const result = await syncMatches(force);
  if (result.newMatches > 0) {
    revalidatePath("/");
  }
  return result;
}
