"use client";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

/** Calwyn's track: the deep fill, the picked choice white and lifted. */
export function ThemeToggle({ withLabels = false }: { withLabels?: boolean }) {
  const { theme, setTheme } = useTheme();
  // true only in the browser, so the server render never guesses the theme
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const options = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "Match device", icon: Monitor },
  ];
  return (
    <ToggleGroup
      type="single"
      variant="track"
      value={mounted ? (theme ?? "") : ""}
      onValueChange={(v) => v && setTheme(v)}
      aria-label="Appearance"
    >
      {options.map(({ value, label, icon: Icon }) => (
        <ToggleGroupItem key={value} value={value} aria-label={label} className={withLabels ? "max-md:px-2.5 max-md:[&_svg]:hidden" : undefined}>
          <Icon className="size-4" aria-hidden />
          {withLabels && <span>{label}</span>}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
