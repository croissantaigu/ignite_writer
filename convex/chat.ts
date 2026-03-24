import { query, mutation, internalMutation } from "./_generated/server";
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
      .query("chatMessages")
      .withIndex("by_document", (q) => q.eq("documentId", args.documentId))
      .order("asc")
      .collect();
  },
});

export const sendMessage = mutation({
  args: {
    documentId: v.id("documents"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const doc = await ctx.db.get(args.documentId);

    if (!doc) throw new Error("Document not found");
    if (doc.userId !== userId) throw new Error("Unauthorized");

    return await ctx.db.insert("chatMessages", {
      documentId: args.documentId,
      role: "user",
      content: args.content,
      isStreaming: false,
      createdAt: Date.now(),
    });
  },
});

export const createAIMessage = internalMutation({
  args: {
    documentId: v.id("documents"),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("chatMessages", {
      documentId: args.documentId,
      role: "assistant",
      content: "",
      isStreaming: true,
      createdAt: Date.now(),
    });
  },
});

export const updateAIMessage = internalMutation({
  args: {
    messageId: v.id("chatMessages"),
    content: v.string(),
    isStreaming: v.boolean(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.messageId, {
      content: args.content,
      isStreaming: args.isStreaming,
    });
  },
});

export const clearChat = mutation({
  args: { documentId: v.id("documents") },
  handler: async (ctx, args) => {
    const userId = await getCurrentUserId(ctx);
    const doc = await ctx.db.get(args.documentId);

    if (!doc) throw new Error("Document not found");
    if (doc.userId !== userId) throw new Error("Unauthorized");

    const messages = await ctx.db
      .query("chatMessages")
      .withIndex("by_document", (q) => q.eq("documentId", args.documentId))
      .collect();

    for (const msg of messages) {
      await ctx.db.delete(msg._id);
    }
  },
});
