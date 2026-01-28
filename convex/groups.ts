import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { authComponent } from "./auth";
import { generateRsvpCode, generateRsvpToken, hashRsvpCode, formatRsvpCode } from "./lib/rsvpCodes";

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

export const getByRsvpCode = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const normalizedCode = args.code.toUpperCase().replace(/[^A-Z0-9]/g, "");
    const formattedCode = formatRsvpCode(normalizedCode);
    
    return await ctx.db
      .query("groups")
      .withIndex("by_rsvp_code", (q) => q.eq("rsvpCode", formattedCode))
      .first();
  },
});

export const getByRsvpToken = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("groups")
      .withIndex("by_rsvp_token", (q) => q.eq("rsvpToken", args.token))
      .first();
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    addressId: v.optional(v.id("addresses")),
    invitedByUserId: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const rsvpCode = generateRsvpCode();
    const rsvpToken = generateRsvpToken();
    const rsvpCodeHash = hashRsvpCode(rsvpCode);

    const groupId = await ctx.db.insert("groups", {
      name: args.name,
      addressId: args.addressId,
      rsvpCode,
      rsvpToken,
      rsvpCodeHash,
      qrCodeUrl: undefined,
      invitedByUserId: args.invitedByUserId,
      createdAt: Date.now(),
      userId,
    });

    return { groupId, rsvpCode };
  },
});

export const createWithGuests = mutation({
  args: {
    groupName: v.string(),
    addressId: v.optional(v.id("addresses")),
    invitedByUserId: v.optional(v.string()),
    guests: v.array(v.object({
      firstName: v.string(),
      lastName: v.string(),
      email: v.optional(v.string()),
      phone: v.optional(v.string()),
      ageCategory: v.union(v.literal("adult"), v.literal("child")),
      isPrimaryContact: v.optional(v.boolean()),
    })),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const rsvpCode = generateRsvpCode();
    const rsvpToken = generateRsvpToken();
    const rsvpCodeHash = hashRsvpCode(rsvpCode);

    const groupId = await ctx.db.insert("groups", {
      name: args.groupName,
      addressId: args.addressId,
      rsvpCode,
      rsvpToken,
      rsvpCodeHash,
      qrCodeUrl: undefined,
      invitedByUserId: args.invitedByUserId,
      createdAt: Date.now(),
      userId,
    });

    const guestIds: string[] = [];
    for (const guestData of args.guests) {
      const guestId = await ctx.db.insert("guests", {
        ...guestData,
        groupId,
        rsvpStatus: "pending",
        createdAt: Date.now(),
        userId,
      });
      guestIds.push(guestId);
    }

    return { groupId, rsvpCode, guestIds };
  },
});

export const update = mutation({
  args: {
    id: v.id("groups"),
    name: v.optional(v.string()),
    addressId: v.optional(v.id("addresses")),
    qrCodeUrl: v.optional(v.string()),
    invitedByUserId: v.optional(v.string()),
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

export const updateWithGuests = mutation({
  args: {
    groupId: v.id("groups"),
    groupName: v.string(),
    addressId: v.optional(v.id("addresses")),
    invitedByUserId: v.optional(v.string()),
    guests: v.array(v.object({
      id: v.optional(v.id("guests")),
      firstName: v.string(),
      lastName: v.string(),
      email: v.optional(v.string()),
      phone: v.optional(v.string()),
      ageCategory: v.union(v.literal("adult"), v.literal("child")),
      isPrimaryContact: v.optional(v.boolean()),
    })),
  },
  handler: async (ctx, args) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }
    
    // Verify group ownership
    const existingGroup = await ctx.db.get(args.groupId);
    if (!existingGroup || existingGroup.userId !== userId) {
      throw new Error("Group not found");
    }
    
    // Update group
    await ctx.db.patch(args.groupId, {
      name: args.groupName,
      addressId: args.addressId,
      invitedByUserId: args.invitedByUserId,
    });
    
    // Get existing guests
    const existingGuests = await ctx.db
      .query("guests")
      .withIndex("by_group_id", (q) => q.eq("groupId", args.groupId))
      .collect();
    
    const existingGuestIds = new Set(existingGuests.map(g => g._id));
    const updatedGuestIds = new Set(args.guests.filter(g => g.id).map(g => g.id));
    
    // Delete guests that are no longer in the list
    for (const existingGuest of existingGuests) {
      if (!updatedGuestIds.has(existingGuest._id)) {
        await ctx.db.delete(existingGuest._id);
      }
    }
    
    // Update or create guests
    for (const guestData of args.guests) {
      if (guestData.id && existingGuestIds.has(guestData.id)) {
        // Update existing guest
        await ctx.db.patch(guestData.id, {
          firstName: guestData.firstName,
          lastName: guestData.lastName,
          email: guestData.email,
          phone: guestData.phone,
          ageCategory: guestData.ageCategory,
          isPrimaryContact: guestData.isPrimaryContact,
        });
      } else {
        // Create new guest
        await ctx.db.insert("guests", {
          firstName: guestData.firstName,
          lastName: guestData.lastName,
          email: guestData.email,
          phone: guestData.phone,
          ageCategory: guestData.ageCategory,
          isPrimaryContact: guestData.isPrimaryContact,
          groupId: args.groupId,
          rsvpStatus: "pending",
          createdAt: Date.now(),
          userId,
        });
      }
    }
    
    return await ctx.db.get(args.groupId);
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
    
    const guests = await ctx.db
      .query("guests")
      .withIndex("by_group_id", (q) => q.eq("groupId", args.id))
      .collect();
    
    for (const guest of guests) {
      await ctx.db.delete(guest._id);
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

export const getGroupWithGuestsPublic = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const group = await ctx.db
      .query("groups")
      .withIndex("by_rsvp_token", (q) => q.eq("rsvpToken", args.token))
      .first();
    
    if (!group) {
      return null;
    }

    const guests = await ctx.db
      .query("guests")
      .withIndex("by_group_id", (q) => q.eq("groupId", group._id))
      .collect();

    // Get couple info for RSVP deadline
    const couple = await ctx.db
      .query("couples")
      .withIndex("by_user_id", (q) => q.eq("userId", group.userId))
      .first();

    const isDeadlinePassed = couple?.rsvpDeadline ? Date.now() > couple.rsvpDeadline : false;

    return {
      group: {
        _id: group._id,
        name: group.name,
        rsvpCode: group.rsvpCode,
      },
      guests: guests.map(g => ({
        _id: g._id,
        firstName: g.firstName,
        lastName: g.lastName,
        rsvpStatus: g.rsvpStatus,
        ageCategory: g.ageCategory,
        dietaryRestrictions: g.dietaryRestrictions,
        songRequest: g.songRequest,
        messageToCouple: g.messageToCouple,
      })),
      rsvpDeadline: couple?.rsvpDeadline,
      isDeadlinePassed,
    };
  },
});

export const verifyRsvpCode = query({
  args: { code: v.string() },
  handler: async (ctx, args) => {
    const formattedCode = formatRsvpCode(args.code);
    
    const group = await ctx.db
      .query("groups")
      .withIndex("by_rsvp_code", (q) => q.eq("rsvpCode", formattedCode))
      .first();
    
    if (!group) {
      return null;
    }

    const guests = await ctx.db
      .query("guests")
      .withIndex("by_group_id", (q) => q.eq("groupId", group._id))
      .collect();

    // Get couple info for RSVP deadline
    const couple = await ctx.db
      .query("couples")
      .withIndex("by_user_id", (q) => q.eq("userId", group.userId))
      .first();

    const isDeadlinePassed = couple?.rsvpDeadline ? Date.now() > couple.rsvpDeadline : false;

    return {
      token: group.rsvpToken,
      groupName: group.name,
      guestCount: guests.length,
      rsvpDeadline: couple?.rsvpDeadline,
      isDeadlinePassed,
    };
  },
});
