"use node";

import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import Anthropic from "@anthropic-ai/sdk";

const getClient = () => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY not configured");
  return new Anthropic({ apiKey });
};

export const generateResponse = action({
  args: {
    documentId: v.id("documents"),
    userMessage: v.string(),
    documentContent: v.string(),
    knowledgeContext: v.string(),
    chatHistory: v.array(
      v.object({
        role: v.union(v.literal("user"), v.literal("assistant")),
        content: v.string(),
      })
    ),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const messageId = await ctx.runMutation(internal.chat.createAIMessage, {
      documentId: args.documentId,
    });

    try {
      const client = getClient();

      const systemPrompt = buildSystemPrompt(
        args.documentContent,
        args.knowledgeContext
      );

      const messages: Anthropic.MessageParam[] = [
        ...args.chatHistory.map((msg) => ({
          role: msg.role as "user" | "assistant",
          content: msg.content,
        })),
        { role: "user" as const, content: args.userMessage },
      ];

      const response = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        system: systemPrompt,
        messages,
        stream: true,
      });

      let fullContent = "";
      let lastUpdate = Date.now();

      for await (const event of response) {
        if (
          event.type === "content_block_delta" &&
          event.delta.type === "text_delta"
        ) {
          fullContent += event.delta.text;
          const now = Date.now();
          if (now - lastUpdate > 400) {
            lastUpdate = now;
            await ctx.runMutation(internal.chat.updateAIMessage, {
              messageId,
              content: fullContent,
              isStreaming: true,
            });
          }
        }
      }

      await ctx.runMutation(internal.chat.updateAIMessage, {
        messageId,
        content: fullContent,
        isStreaming: false,
      });

      return fullContent;
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to generate response";

      await ctx.runMutation(internal.chat.updateAIMessage, {
        messageId,
        content: `Error: ${errorMessage}`,
        isStreaming: false,
      });

      throw error;
    }
  },
});

function buildSystemPrompt(
  documentContent: string,
  knowledgeContext: string
): string {
  let prompt = `You are an expert writing assistant embedded in a document editor called Ignite Writer. Your role is to help the user write, edit, and improve their document.

## Guidelines
- Write in a clear, professional tone unless the user asks otherwise.
- When suggesting text to insert into the document, wrap it in a markdown code block labeled "insert" so the user can easily add it:
\`\`\`insert
Your suggested text here
\`\`\`
- Reference the provided knowledge context when relevant.
- Be concise but thorough in your responses.
- If the user asks you to write or rewrite something, provide the full text ready to insert.`;

  if (documentContent.trim()) {
    prompt += `\n\n## Current Document Content\n${documentContent}`;
  }

  if (knowledgeContext.trim()) {
    prompt += `\n\n## Knowledge Context (Reference Material)\n${knowledgeContext}`;
  }

  return prompt;
}
