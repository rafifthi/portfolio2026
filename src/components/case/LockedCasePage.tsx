"use client";

import { useRouter } from "next/navigation";
import CaseLock from "./CaseLock";

/** A case opened by its address while the cases are locked. */
export default function LockedCasePage() {
  const router = useRouter();
  return (
    <main className="desk flex min-h-dvh items-center justify-center p-4">
      <div className="glass-light relative h-[336px] w-full max-w-[340px] overflow-hidden">
        <CaseLock onCancel={() => router.push("/")} />
      </div>
    </main>
  );
}
