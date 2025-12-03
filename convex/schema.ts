import { defineSchema, defineTable } from "convex/schema";
import { v } from "convex/values";

export default defineSchema({
  analyses: defineTable({
    title: v.string(),
    rawText: v.string(),
    executiveSummary: v.string(),
    logistics: v.string(),
    categoryTools: v.string(),
    ecommerce: v.string(),
    trends: v.string(),
    recommendations: v.string(),
    recipients: v.array(v.string()),
    createdAt: v.number(),
  }),
});
