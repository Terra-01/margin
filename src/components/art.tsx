import Image from "next/image";
import { cn } from "@/lib/utils";

/** Margin's illustrations (public/art, MANIFEST.md): flat editorial with grain on a transparent ground. Size and alt
 *  text per image, as the manifest gives them. */
const ART = {
  "landing-hero": { width: 1024, height: 682, alt: "A stack of business papers in a tray, the top page lifted with one line highlighted in yellow and a speech bubble pointing at it." },
  "sign-in": { width: 819, height: 1024, alt: "A closed folder with a padlock and a key resting on top." },
  "home-start": { width: 1024, height: 682, alt: "A page going into a tray, a short summary card, and a speech bubble with a page behind it." },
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

/** At night the ink parts would sink into the dark ground (and into a dark card), so the picture sits on a plate a
 *  little lighter than a card. A card that holds only a picture can wear the plate itself. */
export const ART_PLATE = "dark:bg-[color-mix(in_oklab,var(--c-ink)_24%,var(--c-panel))]";

/** One illustration, the same everywhere. Its width comes from `className` (say `w-[168px]`) and `sizes` should match
 *  it. `decorative` when the words beside it already say the same thing (alt=""). At night it sits on ART_PLATE.
 *  Its colours are never filtered, and it never moves. */
export function Art({
  name, className, sizes = "200px", decorative, preload,
}: {
  name: ArtName;
  className?: string;
  sizes?: string;
  decorative?: boolean;
  preload?: boolean;
}) {
  const { width, height, alt } = ART[name];
  return (
    <span className={cn("block shrink-0 dark:rounded-card dark:p-2", ART_PLATE, className)}>
      <Image
        src={`/art/${name}.png`}
        width={width}
        height={height}
        alt={decorative ? "" : alt}
        sizes={sizes}
        preload={preload}
        loading={preload ? "eager" : undefined}
        fetchPriority={preload ? "high" : undefined}
        className="block h-auto w-full select-none"
        draggable={false}
      />
    </span>
  );
}
