import { query } from "./_generated/server";
import { authComponent } from "./auth";

export const getStats = query({
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const guests = await ctx.db
      .query("guests")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .collect();
    const groups = await ctx.db
      .query("groups")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .collect();
    const couples = await ctx.db
      .query("couples")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .collect();

    const totalGuests = guests.length;
    const confirmedGuests = guests.filter((g) => g.rsvpStatus === "confirmed").length;
    const pendingGuests = guests.filter((g) => g.rsvpStatus === "pending").length;
    const declinedGuests = guests.filter((g) => g.rsvpStatus === "declined").length;
    const adultGuests = guests.filter((g) => g.ageCategory === "adult").length;
    const childGuests = guests.filter((g) => g.ageCategory === "child").length;
    const responseRate = totalGuests > 0
      ? Math.round(((totalGuests - pendingGuests) / totalGuests) * 100)
      : 0;

    return {
      totalGuests,
      confirmedGuests,
      pendingGuests,
      declinedGuests,
      adultGuests,
      childGuests,
      responseRate,
      totalGroups: groups.length,
      totalCouples: couples.length,
    };
  },
});

export const getRecentActivity = query({
  handler: async (ctx) => {
    const user = await authComponent.getAuthUser(ctx);
    const userId = user?._id;
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const recentGuests = await ctx.db
      .query("guests")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .order("desc")
      .take(10);
    const recentGroups = await ctx.db
      .query("groups")
      .withIndex("by_user_id", (q) => q.eq("userId", userId))
      .order("desc")
      .take(10);

    return {
      recentGuests,
      recentGroups,
    };
  },
});
