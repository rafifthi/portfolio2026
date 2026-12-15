"use client";

import BallCursor from "@/components/BallCursor";
import { ThemeProvider } from "@/components/ThemeProvider";

export default function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      {children}
      <BallCursor />
    </ThemeProvider>
  );
}
