import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { FONTS } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Margin", template: "%s · Margin" },
  description: "Ask your paperwork anything. Every answer shows the page it came from.",
};

const clerkConfigured = !!process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY;

export default function RootLayout({ children }: LayoutProps<"/">) {
  const app = (
    <ThemeProvider>
      <TooltipProvider delayDuration={300}>
        {children}
        <Toaster />
      </TooltipProvider>
    </ThemeProvider>
  );
  return (
    <html lang="en" className={`${FONTS} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full">{clerkConfigured ? <ClerkProvider>{app}</ClerkProvider> : app}</body>
    </html>
  );
}
