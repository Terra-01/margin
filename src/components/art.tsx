import Image from "next/image";
import { cn } from "@/lib/utils";

/** Margin's illustrations (public/art, MANIFEST.md): flat editorial with grain on a transparent ground. Size and alt
 *  text per image, as the manifest gives them. */
const ART = {
  "landing-hero": { width: 1024, height: 682, alt: "A stack of business papers in a tray, the top page lifted with one line highlighted in yellow and a speech bubble pointing at it." },
  "sign-in": { width: 819, height: 1024, alt: "A closed folder with a padlock and a key resting on top." },
  "home-start": { width: 1024, height: 384, alt: "A page going into a tray, a short summary card, and a speech bubble with a page behind it." },
  "documents-empty": { width: 1024, height: 1024, alt: "An empty document tray with one page arriving from above." },
  reading: { width: 1024, height: 1024, alt: "A page with a magnifying glass moving along its lines and a small check mark." },
  "couldnt-read": { width: 1024, height: 1024, alt: "A blurry, skewed photocopy beside a clean, crisp page." },
  "answer-not-found": { width: 1024, height: 1024, alt: "An open folder of searched pages with an empty dashed box and a magnifying glass." },
  "your-data": { width: 1024, height: 682, alt: "A small lockbox holding documents, with a key lying outside it." },
  "deleted-gone": { width: 1024, height: 1024, alt: "A page breaking into small squares that drift away, leaving a small receipt." },
  "not-found": { width: 1024, height: 1024, alt: "An empty folder beside a signpost pointing back toward a small house." },
  error: { width: 1024, height: 1024, alt: "A small printer with a jammed page being freed by tweezers." },
  "limit-reached": { width: 1024, height: 682, alt: "A tidy desk at evening with a closed folder, an hourglass and a crescent moon." },
} as const;

export type ArtName = keyof typeof ART;

/** No longer used: each picture has a night version now (public/art/dark), so nothing sits on a plate. Kept only so
 *  src/app/(app)/data/page.tsx still builds until it drops the import; remove both together. */

/** One illustration, the same everywhere. Its width comes from `className` (say `w-[168px]`) and `sizes` should match
 *  it. `decorative` when the words beside it already say the same thing (alt=""). Day and night are two drawings
 *  (public/art and public/art/dark, made by scripts/art-dark.mjs); the theme class shows one, and only that one loads,
 *  since both stay lazy (never preload or eager here: that would load both). Its colours are never filtered, and it
 *  never moves. */
export function Art({
  name, className, sizes = "200px", decorative,
}: {
  name: ArtName;
  className?: string;
  sizes?: string;
  decorative?: boolean;
}) {
  const { width, height, alt } = ART[name];
  const common = { width, height, sizes, draggable: false };
  return (
    <span className={cn("block shrink-0", className)}>
      <Image {...common} src={`/art/${name}.png`} alt={decorative ? "" : alt} className="block h-auto w-full select-none dark:hidden" />
      <Image {...common} src={`/art/dark/${name}.png`} alt="" aria-hidden className="hidden h-auto w-full select-none dark:block" />
    </span>
  );
}
