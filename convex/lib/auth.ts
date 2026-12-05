import { ConvexError } from "convex/values";

import type { MutationCtx } from "../_generated/server";
import { authComponent } from "../betterAuth/auth";

export async function requireAdmin(ctx: MutationCtx) {
  const identity = await ctx.auth.getUserIdentity();

  if (!identity) {
    throw new ConvexError("UNAUTHORIZED");
  }

  const user = await authComponent.getAnyUserById(
    ctx,
    identity.subject,
  );

  if (!user) {
    throw new ConvexError("UNAUTHORIZED");
  }

  if (user.role !== "admin") {
    throw new ConvexError("FORBIDDEN");
  }

  return user;
}