import "server-only";
import { currentUser, type User } from "@clerk/nextjs/server";
import { cache } from "react";

export function learnerIdFor(user: Pick<User, "id" | "externalId">) {
  // Clerk imports the previous instance's user ID into the server-managed external ID.
  if (process.env.CLERK_SECRET_KEY?.startsWith("sk_live_") && user.externalId && /^user_[a-zA-Z0-9]+$/.test(user.externalId)) {
    return user.externalId;
  }
  return user.id;
}

export const getLearnerId = cache(async (userId: string) => {
  if (!process.env.CLERK_SECRET_KEY?.startsWith("sk_live_")) return userId;

  const user = await currentUser();
  if (!user || user.id !== userId) throw new Error("Unable to verify learner identity");
  return learnerIdFor(user);
});
