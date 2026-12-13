import "server-only";
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import { env } from "../env";
import { answerInstructions, explainInstructions, overviewInstructions, passagesBlock } from "./prompts";
import { AnswerDraft, Explanation, OverviewDraft, type AI, type PassageForAI } from "./types";

/** OpenAI-backed AI. Nothing is stored on OpenAI's side (store: false). */
export function openaiAI(): AI {
  const client = new OpenAI();

  async function parse<T>(instructions: string, input: string, schema: Parameters<typeof zodTextFormat>[0], name: string): Promise<T> {
    const res = await client.responses.parse({
      model: env.chatModel,
      store: false,
      instructions,
      input,
      text: { format: zodTextFormat(schema, name) },
    });
    if (!res.output_parsed) throw new Error("The AI returned no usable answer.");
    return res.output_parsed as T;
  }

  return {
    async embed(texts) {
      const out: number[][] = [];
      for (let i = 0; i < texts.length; i += 96) {
        const res = await client.embeddings.create({ model: env.embeddingModel, input: texts.slice(i, i + 96) });
        out.push(...res.data.map((d) => d.embedding));
      }
      return out;
    },
    answer: (question: string, passages: PassageForAI[]) =>
      parse<AnswerDraft>(answerInstructions, `Question: ${question}\n\n${passagesBlock(passages)}`, AnswerDraft, "answer"),
    overview: (doc, passages) =>
      parse<OverviewDraft>(overviewInstructions, `Document: ${doc.title} (${doc.kind})\n\n${passagesBlock(passages)}`, OverviewDraft, "overview"),
    explain: (text) => parse<Explanation>(explainInstructions, `<passage>\n${text.replace(/<\/?passage/gi, "‹passage")}\n</passage>`, Explanation, "explanation"),
  };
}
