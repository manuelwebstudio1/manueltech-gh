import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  inverted = false,
  compact = false,
}: {
  className?: string;
  inverted?: boolean;
  compact?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("inline-flex items-center gap-2.5", className)}
      aria-label="ManuelTech home"
    >
      <Image
        src="/brand/logo-mark.png"
        alt=""
        width={715}
        height={215}
        className={cn(
          "h-9 w-auto object-contain object-left sm:h-10 md:h-11",
          compact && "h-8 sm:h-9 md:h-9",
        )}
        preload
      />
      <span
        className={cn(
          "font-heading text-[1.35rem] font-extrabold tracking-tight sm:text-2xl",
          inverted ? "text-white" : "text-navy",
          compact && "text-xl sm:text-[1.35rem]",
        )}
      >
        ManuelTech
      </span>
    </Link>
  );
}
