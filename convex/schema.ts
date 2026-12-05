import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const tables = {
  projects: defineTable({
    title: v.string(),
    slug: v.string(),
    category: v.string(),
    location: v.string(),
    year: v.string(),
    description: v.string(),
    coverImage: v.id("_storage"),
    images: v.array(v.string()),
    aboutProjectLayout: v.union(v.literal("horizontal"), v.literal("vertical")),
    showOnHome: v.optional(v.boolean()),
    createdAt: v.number(),
    status: v.optional(
      v.union(
        v.literal("published"),
        v.literal("draft"),
        v.literal("unpublished"),
      ),
    ),
  })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"])
    .index("by_status_and_createdAt", ["status", "createdAt"])
    .index("by_on_home_and_status", ["showOnHome", "status"]),
};

const schema = defineSchema(tables);

export default schema;
