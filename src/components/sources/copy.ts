"use client";
import { toast } from "sonner";

/** Copy words to the clipboard and say so, or say plainly that it didn't work (no clipboard, or permission refused). */
export async function copyWithReceipt(text: string, done: string) {
  try {
    await navigator.clipboard.writeText(text);
    toast.success(done);
  } catch {
    toast.error("I couldn't copy that. Select the words and copy them yourself.");
  }
}
