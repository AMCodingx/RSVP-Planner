import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { authComponent } from "./auth";

export const getAll = query({
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    return await ctx.db
      .query("couples")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .order("desc")
      .take(1000);
  },
});

export const getById = query({
  args: { id: v.id("couples") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const couple = await ctx.db.get(args.id);
    if (!couple || couple.userId !== userId) {
      return null;
    }
    return couple;
  },
});

export const getByAuthUserId = query({
  args: { authUserId: v.string() },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    return await ctx.db
      .query("couples")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("authUserId"), args.authUserId))
      .first();
  },
});

export const create = mutation({
  args: {
    partner1FirstName: v.string(),
    partner1LastName: v.string(),
    partner2FirstName: v.string(),
    partner2LastName: v.string(),
    weddingDate: v.optional(v.number()),
    rsvpDeadline: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }

    // Validate both partners are set
    if (!args.partner1FirstName.trim() || !args.partner1LastName.trim()) {
      throw new Error("Partner 1 first and last name are required");
    }
    if (!args.partner2FirstName.trim() || !args.partner2LastName.trim()) {
      throw new Error("Partner 2 first and last name are required");
    }

    return await ctx.db.insert("couples", {
      ...args,
      authUserId: userId,
      createdAt: Date.now(),
      userId,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("couples"),
    partner1FirstName: v.optional(v.string()),
    partner1LastName: v.optional(v.string()),
    partner2FirstName: v.optional(v.string()),
    partner2LastName: v.optional(v.string()),
    weddingDate: v.optional(v.number()),
    rsvpDeadline: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== userId) {
      throw new Error("Couple not found");
    }
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
    return await ctx.db.get(id);
  },
});

export const remove = mutation({
  args: { id: v.id("couples") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== userId) {
      throw new Error("Couple not found");
    }
    await ctx.db.delete(args.id);
  },
});

export const getCount = query({
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const couples = await ctx.db
      .query("couples")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .collect();
    return couples.length;
  },
});

// Public query for RSVP page - gets wedding info by group token
export const getWeddingInfoPublic = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const group = await ctx.db
      .query("groups")
      .withIndex("by_rsvp_token", (q) => q.eq("rsvpToken", args.token))
      .first();
    
    if (!group) {
      return null;
    }

    const couple = await ctx.db
      .query("couples")
      .withIndex("by_user_id", (q) => q.eq("userId", group.userId))
      .first();
    
    const venue = await ctx.db
      .query("venues")
      .withIndex("by_user_id", (q) => q.eq("userId", group.userId))
      .first();

    return {
      couple: couple ? {
        partner1FirstName: couple.partner1FirstName,
        partner1LastName: couple.partner1LastName,
        partner2FirstName: couple.partner2FirstName,
        partner2LastName: couple.partner2LastName,
        weddingDate: couple.weddingDate,
        rsvpDeadline: couple.rsvpDeadline,
      } : null,
      venue: venue ? {
        name: venue.name,
        ceremonyStartTime: venue.ceremonyStartTime,
      } : null,
    };
  },
});
