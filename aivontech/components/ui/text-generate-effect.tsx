"use client";
import { cn } from "@/lib/utils";

export const TextGenerateEffect = ({
  words,
  className,
}: {
  words: string;
  className?: string;
  filter?: boolean;
  duration?: number;
}) => {
  const wordsArray = words.split(" ");

  return (
    <div className={cn("font-bold", className)}>
      <div className="mt-4">
        <div className="leading-snug tracking-wide">
          {wordsArray.map((word, idx) => {
            const isHighlight = word.includes("Advanced") || word.includes("AI");
            return (
              <span
                key={`${word}-${idx}`}
                className={cn(
                  isHighlight &&
                    "bg-clip-text text-transparent bg-gradient-to-r from-[#00B4D8] to-purple-400",
                )}
              >
                {word}{" "}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};
