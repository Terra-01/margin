import "server-only";
import { env, assertConfigured } from "../env";
import { mockAI } from "./mock";
import { openaiAI } from "./openai";
import type { AI } from "./types";

let instance: AI | null = null;
export function ai(): AI {
  if (instance) return instance;
  if (env.openai) return (instance = openaiAI());
  assertConfigured("openai");
  return (instance = mockAI());
}
export * from "./types";
