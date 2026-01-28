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
      .query("guests")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .order("desc")
      .take(1000);
  },
});

export const getById = query({
  args: { id: v.id("guests") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const guest = await ctx.db.get(args.id);
    if (!guest || guest.userId !== userId) {
      return null;
    }
    return guest;
  },
});

export const getByGroupId = query({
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

export const create = mutation({
  args: {
    firstName: v.string(),
    lastName: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    ageCategory: v.union(v.literal("adult"), v.literal("child")),
    groupId: v.optional(v.id("groups")),
    invitedBy: v.optional(v.string()),
    specialNotes: v.optional(v.string()),
    isPrimaryContact: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    return await ctx.db.insert("guests", {
      ...args,
      rsvpStatus: "pending",
      createdAt: Date.now(),
      userId,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("guests"),
    firstName: v.optional(v.string()),
    lastName: v.optional(v.string()),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    ageCategory: v.optional(v.union(v.literal("adult"), v.literal("child"))),
    groupId: v.optional(v.id("groups")),
    rsvpStatus: v.optional(v.union(v.literal("pending"), v.literal("confirmed"), v.literal("declined"))),
    invitedBy: v.optional(v.string()),
    specialNotes: v.optional(v.string()),
    isPrimaryContact: v.optional(v.boolean()),
    dietaryRestrictions: v.optional(v.string()),
    songRequest: v.optional(v.string()),
    messageToCouple: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== userId) {
      throw new Error("Guest not found");
    }
    const { id, ...updates } = args;
    await ctx.db.patch(id, updates);
    return await ctx.db.get(id);
  },
});

export const remove = mutation({
  args: { id: v.id("guests") },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== userId) {
      throw new Error("Guest not found");
    }
    await ctx.db.delete(args.id);
  },
});

export const updateRsvpStatus = mutation({
  args: {
    id: v.id("guests"),
    rsvpStatus: v.union(v.literal("pending"), v.literal("confirmed"), v.literal("declined")),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    const existing = await ctx.db.get(args.id);
    if (!existing || existing.userId !== userId) {
      throw new Error("Guest not found");
    }
    await ctx.db.patch(args.id, { rsvpStatus: args.rsvpStatus });
    return await ctx.db.get(args.id);
  },
});

export const submitRsvpPublic = mutation({
  args: {
    token: v.string(),
    updates: v.array(v.object({
      guestId: v.id("guests"),
      status: v.union(v.literal("pending"), v.literal("confirmed"), v.literal("declined")),
      dietaryRestrictions: v.optional(v.string()),
      songRequest: v.optional(v.string()),
      messageToCouple: v.optional(v.string()),
    })),
    newsletterEmail: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const group = await ctx.db
      .query("groups")
      .withIndex("by_rsvp_token", (q) => q.eq("rsvpToken", args.token))
      .first();
    
    if (!group) {
      throw new Error("Invalid RSVP token");
    }

    // Check RSVP deadline
    const couple = await ctx.db
      .query("couples")
      .withIndex("by_user_id", (q) => q.eq("userId", group.userId))
      .first();
    
    if (couple?.rsvpDeadline && Date.now() > couple.rsvpDeadline) {
      throw new Error("RSVP deadline has passed");
    }

    const guestUpdates = [];
    
    for (const update of args.updates) {
      const guest = await ctx.db.get(update.guestId);
      
      if (!guest || guest.groupId !== group._id) {
        throw new Error("Invalid guest");
      }

      const previousStatus = guest.rsvpStatus;
      
      await ctx.db.patch(update.guestId, {
        rsvpStatus: update.status,
        dietaryRestrictions: update.dietaryRestrictions,
        songRequest: update.songRequest,
        messageToCouple: update.messageToCouple,
      });

      guestUpdates.push({
        guestId: update.guestId,
        previousStatus,
        newStatus: update.status,
        dietaryRestrictions: update.dietaryRestrictions,
        songRequest: update.songRequest,
        messageToCouple: update.messageToCouple,
      });
    }

    await ctx.db.insert("rsvpSubmissions", {
      groupId: group._id,
      guestUpdates,
      newsletterEmail: args.newsletterEmail,
      submittedAt: Date.now(),
    });

    return { success: true };
  },
});
