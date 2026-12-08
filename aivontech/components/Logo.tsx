import Image from "next/image";
import { cn } from "@/lib/utils";

type LogoVariant =
  | "auto"
  | "light"
  | "dark"
  | "stacked"
  | "white"
  | "black"
  | "icon";

export interface LogoProps {
  variant?: LogoVariant;
  className?: string;
  alt?: string;
  width?: number;
  height?: number;
  priority?: boolean;
}

const LOGO_ASSETS: Record<
  Exclude<LogoVariant, "auto">,
  { src: string; width: number; height: number }
> = {
  light: {
    src: "/companylogo/aivontech-logo-horizontal.svg",
    width: 380,
    height: 90,
  },
  dark: {
    src: "/companylogo/aivontech-logo-horizontal-dark.svg",
    width: 380,
    height: 90,
  },
  stacked: {
    src: "/companylogo/aivontech-logo-stacked.svg",
    width: 300,
    height: 240,
  },
  white: {
    src: "/companylogo/aivontech-logo-white.svg",
    width: 380,
    height: 90,
  },
  black: {
    src: "/companylogo/aivontech-logo-black.svg",
    width: 380,
    height: 90,
  },
  icon: {
    src: "/companylogo/aivontech-icon.svg",
    width: 64,
    height: 64,
  },
};

export function Logo({
  variant = "auto",
  className,
  alt = "AIvontech",
  width,
  height,
  priority = false,
}: LogoProps) {
  if (variant !== "auto") {
    const asset = LOGO_ASSETS[variant];
    return (
      <Image
        src={asset.src}
        alt={alt}
        width={width ?? asset.width}
        height={height ?? asset.height}
        priority={priority}
        unoptimized
        className={cn("h-8 w-auto", className)}
      />
    );
  }

  const lightAsset = LOGO_ASSETS.light;
  const darkAsset = LOGO_ASSETS.dark;

  return (
    <>
      <Image
        src={lightAsset.src}
        alt={alt}
        width={width ?? lightAsset.width}
        height={height ?? lightAsset.height}
        priority={priority}
        unoptimized
        className={cn("h-8 w-auto dark:hidden", className)}
      />
      <Image
        src={darkAsset.src}
        alt={alt}
        width={width ?? darkAsset.width}
        height={height ?? darkAsset.height}
        priority={priority}
        unoptimized
        className={cn("hidden h-8 w-auto dark:block", className)}
      />
    </>
  );
}
