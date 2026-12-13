// path: src/components/ui/field-look.ts
// One field (FIELDS, the founder's "A · Dark edge when typing", 2026-11-18): the forms kit's look (forms/field.tsx
// `FieldBox`) drawn on a single element, for the `ui/*` fields and for a host that keeps its own bare <input>,
// <textarea> or <select> (its handlers, ref, id and label stay its own). White raised fill, one 1 px edge that darkens a
// step under a pointer, an ink edge drawn inside on focus (so nothing moves), the red edge on an error kept through
// focus, the wash when disabled, the control's height (40 px on a computer, 44 on a phone) and corner (11 px), 15 px
// words (16 on a phone), the kit's placeholder ink, and browser autofill in the warm wash. Blue stays the keyboard focus
// ring of a button, a row and a chip; a field never draws it. No "use client": a server module may read these.

/** The words' size: the kit's (`--field-fs`), 16 px on a phone so a phone does not zoom. */
const TEXT = "text-[length:var(--field-fs,16px)] md:text-[length:var(--field-fs,15px)]";

/** The ink focus, as `FieldBox`'s: the edge turns ink and a 0.5 px ink line is drawn inside it. */
export const FIELD_FOCUS = "focus-visible:border-ink focus-visible:shadow-[inset_0_0_0_0.5px_var(--c-ink)] focus:border-ink focus:shadow-[inset_0_0_0_0.5px_var(--c-ink)]";

/** An error: the red edge, kept through focus (the focus's line inside it red too). */
export const FIELD_INVALID = "aria-invalid:border-bad aria-invalid:focus:border-bad aria-invalid:focus:shadow-[inset_0_0_0_0.5px_var(--c-bad)] aria-invalid:focus-visible:border-bad aria-invalid:focus-visible:shadow-[inset_0_0_0_0.5px_var(--c-bad)]";

/** The frame: the fill, the edge (a step darker under a pointer, not while it or a field inside it is focused), the corner, the inside. */
export const FIELD_FRAME = `w-full min-w-0 rounded-[var(--field-r,var(--control-radius,0.6875rem))] border border-[color:var(--control-field-border,var(--c-edge))] bg-[color:var(--c-raised,var(--color-panel))] px-[var(--field-px,14px)] text-ink outline-none transition-[border-color,box-shadow,background-color] duration-150 ease-[ease] hover:not-focus-within:border-[color:var(--c-edge-hover,var(--c-edge))] placeholder:text-[color:var(--c-ph,var(--color-faint))] autofill:shadow-[inset_0_0_0_1000px_var(--c-wash)] autofill:[-webkit-text-fill-color:var(--c-ink)] disabled:cursor-not-allowed disabled:border-transparent disabled:bg-wash disabled:text-ink-soft ${TEXT}`;

/** The whole look on one element. */
export const FIELD_ELEMENT = `${FIELD_FRAME} ${FIELD_FOCUS} ${FIELD_INVALID}`;

/** A one-line field (an input, a select): the control's height. */
export const FIELD_LINE = "h-[var(--field-h,var(--control-field-height,2.5rem))]";

/** Several lines: two lines tall at least, growing with its words, as the kit's `AreaField`. A host with a fixed height
 *  (a big paste box) adds its own height and `[field-sizing:fixed]`. */
export const FIELD_AREA = "block min-h-[calc(var(--field-h,var(--control-field-height,2.5rem))*2)] resize-none py-2.5 leading-relaxed [field-sizing:content]";

/** A label above a field: the kit's (`LABEL_TYPE`, 14 px ink-2, medium), 6 px over it. */
export const FIELD_LABEL = "mb-1.5 block text-ink-soft text-[length:var(--field-lf,14px)] leading-snug font-medium";
