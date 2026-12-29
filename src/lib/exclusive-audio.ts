import { type RefObject, useEffect } from "react";

/** Pauses this player when another one on the page starts. */
export function useExclusiveAudio(ref: RefObject<HTMLAudioElement | null>) {
  useEffect(() => {
    // Media events don't bubble, but they can be caught on the way down.
    const onPlay = (event: Event) => {
      if (event.target !== ref.current) ref.current?.pause();
    };
    document.addEventListener("play", onPlay, true);
    return () => document.removeEventListener("play", onPlay, true);
  }, [ref]);
}
