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
      .query("venues")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .order("desc")
      .take(1000);
  },
});

export const getById = query({
  args: { id: v.id("venues") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const venue = await ctx.db.get(args.id);
    if (!venue || venue.userId !== userId) {
      return null;
    }
    return venue;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    addressId: v.optional(v.id("addresses")),
    ceremonyStartTime: v.optional(v.number()),
    receptionStartTime: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    return await ctx.db.insert("venues", {
      ...args,
      createdAt: Date.now(),
      userId,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("venues"),
    name: v.optional(v.string()),
    addressId: v.optional(v.id("addresses")),
    ceremonyStartTime: v.optional(v.number()),
    receptionStartTime: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== userId) {
      throw new Error("Venue not found");
    }
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
    return await ctx.db.get(id);
  },
});

export const remove = mutation({
  args: { id: v.id("venues") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== userId) {
      throw new Error("Venue not found");
    }
    await ctx.db.delete(args.id);
  },
});
