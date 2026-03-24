import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getCurrentUserId } from "./lib/auth";

export const listByDocument = query({
  args: { documentId: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const doc = await ctx.db.get(args.documentId);

    if (!doc) return [];
    if (doc.userId !== userId) throw new Error("Unauthorized");

    return await ctx.db
      .query("knowledgeItems")
      .withIndex("by_document", (q) => q.eq("documentId", args.documentId))
      .order("desc")
      .collect();
  },
});

export const create = mutation({
  args: {
    documentId: v.id("documents"),
    title: v.string(),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const doc = await ctx.db.get(args.documentId);

    if (!doc) throw new Error("Document not found");
    if (doc.userId !== userId) throw new Error("Unauthorized");

    return await ctx.db.insert("knowledgeItems", {
      documentId: args.documentId,
      userId,
      title: args.title,
      content: args.content,
      createdAt: Date.now(),
    });
  },
});

export const remove = mutation({
  args: { knowledgeId: v.id("knowledgeItems") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const item = await ctx.db.get(args.knowledgeId);

    if (!item) throw new Error("Knowledge item not found");
    if (item.userId !== userId) throw new Error("Unauthorized");

    await ctx.db.delete(args.knowledgeId);
  },
});
