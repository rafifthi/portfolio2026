"use client";

import BallCursor from "@/components/BallCursor";
import CompanionDock from "@/components/rive/CompanionDock";
import { ThemeProvider } from "@/components/ThemeProvider";

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      {children}
      <CompanionDock />
      <BallCursor />
    </ThemeProvider>
  );
}
