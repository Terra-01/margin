import { after, NextResponse } from "next/server";
import { z } from "zod";
import { UserError, createUpload } from "@/lib/documents";
import { KINDS } from "@/lib/domain/kinds";
import { withUser } from "@/lib/http";
import { processVersion } from "@/lib/processing/process";

export const maxDuration = 300;

const Fields = z.object({
  kind: z.enum(KINDS),
  title: z.string().trim().max(140).optional(),
  documentId: z.string().optional(),
  role: z.enum(["replacement", "amendment"]).optional(),
  label: z.string().trim().max(80).optional(),
});

export const POST = withUser(async (userId, req) => {
  const form = await req.formData();
  const file = form.get("file");
  if (!(file instanceof File)) throw new UserError("Choose a file to upload.");
  const fields = Fields.safeParse(Object.fromEntries([...form.entries()].filter(([k, v]) => k !== "file" && v !== "")));
  if (!fields.success) throw new UserError("Some details about the file were missing.");
  const { documentId, versionId } = await createUpload(userId, { file, ...fields.data });
  after(() => processVersion(userId, versionId));
  return NextResponse.json({ documentId, versionId });
});
