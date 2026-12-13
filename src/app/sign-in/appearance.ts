import type { SignIn } from "@clerk/nextjs";
import type { ComponentProps } from "react";

type Appearance = NonNullable<ComponentProps<typeof SignIn>["appearance"]>;

/** Clerk's sign-in and sign-up in Calwyn's calm look. CSS variables, so the dark set follows the page's own class:
 *  ink primary, the cream ground's inks, white fields with the control's edge, 11 px corners, Onest. */
export const CLERK_APPEARANCE: Appearance = {
  variables: {
    colorPrimary: "var(--c-ink)",
    colorPrimaryForeground: "var(--c-on-ink)",
    colorDanger: "var(--c-bad-ink)",
    colorSuccess: "var(--c-good-ink)",
    colorForeground: "var(--c-ink)",
    colorMutedForeground: "var(--c-ink-soft)",
    colorNeutral: "var(--c-ink)",
    colorBackground: "var(--c-raised)",
    colorInput: "var(--c-raised)",
    colorInputForeground: "var(--c-ink)",
    colorRing: "var(--c-blue)",
    colorModalBackdrop: "var(--c-overlay)",
    fontFamily: "var(--ui-sans)",
    fontFamilyButtons: "var(--ui-sans)",
    borderRadius: "11px",
  },
  elements: {
    cardBox: { borderRadius: "var(--c-radius-card)", boxShadow: "var(--sh-md)", border: "1px solid var(--c-hair)" },
    headerTitle: { fontWeight: 500, letterSpacing: "-0.02em" },
    formButtonPrimary: { height: "var(--control-height)", fontSize: "14px", fontWeight: 500, boxShadow: "none" },
    socialButtonsBlockButton: { height: "var(--control-height)" },
    formFieldInput: { height: "var(--control-height)", borderColor: "var(--c-edge)" },
  },
};
