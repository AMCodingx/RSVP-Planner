import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  guests: defineTable({
    firstName: v.string(),
    lastName: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    ageCategory: v.union(v.literal("adult"), v.literal("child")),
    groupId: v.optional(v.id("groups")),
    rsvpStatus: v.union(v.literal("pending"), v.literal("confirmed"), v.literal("declined")),
    invitedBy: v.optional(v.string()),
    specialNotes: v.optional(v.string()),
    createdAt: v.number(),
    userId: v.optional(v.string()),
  })
    .index("by_group_id", ["groupId"])
    .index("by_rsvp_status", ["rsvpStatus"])
    .index("by_age_category", ["ageCategory"])
    .index("by_invited_by", ["invitedBy"])
    .index("by_user_id", ["userId"]),

  groups: defineTable({
    name: v.string(),
    addressId: v.optional(v.id("addresses")),
    qrCodeGenerated: v.boolean(),
    qrCodeUrl: v.optional(v.string()),
    createdAt: v.number(),
    userId: v.optional(v.string()),
  })
    .index("by_address_id", ["addressId"])
    .index("by_user_id", ["userId"]),

  addresses: defineTable({
    houseNumber: v.optional(v.string()),
    streetAddress: v.string(),
    city: v.string(),
    stateProvince: v.optional(v.string()),
    postalCode: v.string(),
    country: v.string(),
    deliveryInstructions: v.optional(v.string()),
    createdAt: v.number(),
    userId: v.optional(v.string()),
  })
    .index("by_user_id", ["userId"]),

  couples: defineTable({
    authUserId: v.string(),
    partner1FirstName: v.string(),
    partner1LastName: v.string(),
    partner2FirstName: v.string(),
    partner2LastName: v.string(),
    weddingDate: v.optional(v.number()),
    createdAt: v.number(),
    userId: v.optional(v.string()),
  })
    .index("by_auth_user_id", ["authUserId"])
    .index("by_user_id", ["userId"]),

  venues: defineTable({
    name: v.string(),
    addressId: v.optional(v.id("addresses")),
    ceremonyStartTime: v.optional(v.number()),
    receptionStartTime: v.optional(v.number()),
    notes: v.optional(v.string()),
    createdAt: v.number(),
    userId: v.optional(v.string()),
  })
    .index("by_user_id", ["userId"]),
});
