import { v } from "convex/values";
import { query } from "./_generated/server";
import { authComponent } from "./auth";

export const getByGroupId = query({
  args: { groupId: v.id("groups") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    
    const group = await ctx.db.get(args.groupId);
    if (!group || group.userId !== userId) {
      throw new Error("Group not found");
    }
    
    return await ctx.db
      .query("rsvpSubmissions")
      .withIndex("by_group_id", (q) => q.eq("groupId", args.groupId))
      .order("desc")
      .take(100);
  },
});

export const getAll = query({
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    
    const groups = await ctx.db
      .query("groups")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .collect();
    
    const groupIds = new Set(groups.map(g => g._id));
    
    const submissions = await ctx.db
      .query("rsvpSubmissions")
      .order("desc")
      .take(1000);
    
    return submissions.filter(s => groupIds.has(s.groupId));
  },
});
