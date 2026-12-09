import Image from "next/image";
import Link from "next/link";
import wordmarkLight from "../../../public/brand/tgc-logo-wordmark-light.png";
import wordmarkDark from "../../../public/brand/tgc-logo-wordmark-dark.png";

/** Official TGC logo (Techeve — Gaming and Co-working). `tone` = the background it sits on. */
export function Logo({
  tone = "dark",
  className = "h-9 w-auto sm:h-10",
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <Link
      href="/"
      className="inline-flex shrink-0 items-center"
      aria-label="Techeve Gaming & Co-working - home"
    >
      <Image
        src={tone === "dark" ? wordmarkLight : wordmarkDark}
        alt="Techeve Gaming and Co-working"
        priority
        className={className}
        sizes="200px"
      />
    </Link>
  );
}
