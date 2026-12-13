import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireAdmin } from "./lib/auth";
import { paginationOptsValidator } from "convex/server";

const projectStatus = v.union(
  v.literal("published"),
  v.literal("draft"),
  v.literal("unpublished"),
);

const aboutProjectLayout = v.union(
  v.literal("horizontal"),
  v.literal("vertical"),
);

export const hasProjects = query({
  args: {},
  handler: async (ctx) => {
    const projects = await ctx.db.query("projects").first();

    return !!projects;
  },
});

export const getImage = query({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});

export const deleteImage = mutation({
  args: {
    storageId: v.id("_storage"),
  },
  handler: async (ctx, args) => {
    await ctx.storage.delete(args.storageId);
  },
});

export const getProjects = query({
  args: {
    status: v.optional(projectStatus),
    showOnHome: v.optional(v.boolean()),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, args) => {
    const baseQuery = ctx.db.query("projects");
    let projects;

    if (args.showOnHome !== undefined) {
      projects = await baseQuery
        .withIndex("by_on_home_and_status", (q) =>
          q.eq("showOnHome", args.showOnHome).eq("status", "published"),
        )
        .order("desc")
        .paginate(args.paginationOpts);
    } else if (args.status !== undefined) {
      projects = await baseQuery
        .withIndex("by_status", (q) => q.eq("status", args.status))
        .order("desc")
        .paginate(args.paginationOpts);
    } else {
      projects = await baseQuery.order("desc").paginate(args.paginationOpts);
    }

    return {
      ...projects,
      page: await Promise.all(
        projects.page.map(async (project) => ({
          id: project._id,
          title: project.title,
          slug: project.slug,
          category: project.category,
          location: project.location,
          showOnHome: project.showOnHome,
          year: project.year,
          coverImage: await ctx.storage.getUrl(project.coverImage),
          status: project.status,
        })),
      ),
    };
  },
});

export const getProjectNavigation = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const currentProject = await ctx.db.get(args.projectId);

    if (!currentProject) {
      throw new Error("Project not found");
    }

    const next = await ctx.db
      .query("projects")
      .withIndex("by_status_and_createdAt", (q) =>
        q.eq("status", "published").lt("createdAt", currentProject.createdAt),
      )
      .order("desc")
      .first();

    const previous = await ctx.db
      .query("projects")
      .withIndex("by_status_and_createdAt", (q) =>
        q.eq("status", "published").gt("createdAt", currentProject.createdAt),
      )
      .order("asc")
      .first();

    return {
      previous: previous
        ? {
            id: previous._id,
            slug: previous.slug,
          }
        : null,
      next: next
        ? {
            id: next._id,
            slug: next.slug,
          }
        : null,
    };
  },
});

export const getProjectBySlug = query({
  args: {
    slug: v.string(),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("projects")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .first();
  },
});

export const getProjectById = query({
  args: {
    id: v.id("projects"),
  },
  handler: async (ctx, args) => {
    const project = await ctx.db.get("projects", args.id);

    if (!project) {
      throw new Error("Project not found");
    }

    return {
      id: project._id,
      title: project.title,
      slug: project.slug,
      category: project.category,
      location: project.location,
      year: project.year,
      description: project.description,
      coverImage: project.coverImage,
      images: project.images,
      aboutProjectLayout: project.aboutProjectLayout,
    };
  },
});

export const canShowOnHome = query({
  args: { take: v.number() },
  handler: async (ctx, args) => {
    const projects = await ctx.db
      .query("projects")
      .withIndex("by_on_home_and_status", (q) =>
        q.eq("showOnHome", true).eq("status", "published"),
      )
      .take(args.take);

    return projects.length < args.take;
  },
});

export const createProject = mutation({
  args: {
    title: v.string(),
    category: v.string(),
    location: v.string(),
    year: v.string(),
    description: v.string(),
    coverImage: v.id("_storage"),
    images: v.array(v.string()),
    aboutProjectLayout: aboutProjectLayout,
    showOnHome: v.optional(v.boolean()),
    order: v.optional(v.number()),
    status: v.optional(projectStatus),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const FIRST_TRUE = 6;

    const slugBase = args.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    const slug = `${slugBase}-${Math.floor(Math.random() * 1_000_000)}`;

    const recentProjects = await ctx.db
      .query("projects")
      .order("desc")
      .take(FIRST_TRUE);
    const toShowOnHome = recentProjects.length < FIRST_TRUE;

    const projectId = await ctx.db.insert("projects", {
      ...args,
      slug,
      createdAt: Date.now(),
      showOnHome: args.showOnHome ?? toShowOnHome,
    });

    return projectId;
  },
});

export const updateProject = mutation({
  args: {
    id: v.id("projects"),
    updateOptions: v.object({
      title: v.optional(v.string()),
      category: v.optional(v.string()),
      location: v.optional(v.string()),
      year: v.optional(v.string()),
      description: v.optional(v.string()),
      slug: v.optional(v.string()),
      aboutProjectLayout: v.optional(v.string()),
      coverImage: v.optional(v.string()),
      images: v.optional(v.array(v.string())),
      showOnHome: v.optional(v.boolean()),
      order: v.optional(v.number()),
      status: v.optional(projectStatus),
    }),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const existingProject = await ctx.db.get("projects", args.id);

    if (!existingProject) {
      throw new Error("Project not found");
    }

    const sanitizedUpdates = Object.fromEntries(
      Object.entries(args.updateOptions).filter(([key, value]) => {
        if (value === undefined) return false;

        if (Array.isArray(value)) {
          return (
            JSON.stringify(value) !==
            JSON.stringify(existingProject[key as keyof typeof existingProject])
          );
        }

        return value !== existingProject[key as keyof typeof existingProject];
      }),
    );

    if (Object.keys(sanitizedUpdates).length === 0) {
      return args.id;
    }

    await ctx.db.patch(args.id, sanitizedUpdates);

    return args.id;
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

export const deleteProject = mutation({
  args: {
    id: v.id("projects"),
  },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);

    const project = await ctx.db.get("projects", args.id);

    if (!project) {
      throw new Error("Project not found");
    }

    await ctx.db.delete(args.id);
    return args.id;
  },
});
