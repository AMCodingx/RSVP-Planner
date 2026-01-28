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
      .query("groups")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .order("desc")
      .take(1000);
  },
});

export const getById = query({
  args: { id: v.id("groups") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const group = await ctx.db.get(args.id);
    if (!group || group.userId !== userId) {
      return null;
    }
    return group;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    addressId: v.optional(v.id("addresses")),
    qrCodeUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    return await ctx.db.insert("groups", {
      ...args,
      qrCodeGenerated: false,
      createdAt: Date.now(),
      userId,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("groups"),
    name: v.optional(v.string()),
    addressId: v.optional(v.id("addresses")),
    qrCodeGenerated: v.optional(v.boolean()),
    qrCodeUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== userId) {
      throw new Error("Group not found");
    }
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
    return await ctx.db.get(id);
  },
});

export const remove = mutation({
  args: { id: v.id("groups") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== userId) {
      throw new Error("Group not found");
    }
    await ctx.db.delete(args.id);
  },
});

export const getGuestsInGroup = query({
  args: { groupId: v.id("groups") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    return await ctx.db
      .query("guests")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("groupId"), args.groupId))
      .collect();
  },
});

export const getGroupWithGuests = query({
  args: { id: v.id("groups") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const group = await ctx.db.get(args.id);
    if (!group || group.userId !== userId) {
      return null;
    }

    const guests = await ctx.db
      .query("guests")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .filter((q) => q.eq(q.field("groupId"), args.id))
      .collect();

    const address = group.addressId ? await ctx.db.get(group.addressId) : null;

    return { ...group, guests, address };
  },
});
