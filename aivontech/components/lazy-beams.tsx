"use client";

import dynamic from "next/dynamic";

export const LazyBackgroundBeams = dynamic(
  () => import("@/components/ui/background-beams").then((m) => m.BackgroundBeams),
  { ssr: false },
);
