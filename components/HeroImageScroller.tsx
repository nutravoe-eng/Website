"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

export type HeroSlide = {
  src: string;
  alt: string;
  /**
   * A promo banner that carries its own text (e.g. a seasonal poster).
   * It is shown whole (not cropped) over a blurred copy of itself, links to
   * `href`, and the hero's own headline and buttons fade out while it shows.
   */
  promo?: { href: string };
};

const EVENT = "hero-slide-change";
// Latest promo state per channel, so a HeroCopy that mounts after the first
// event still starts in the right state.
const promoState: Record<string, boolean> = {};

export default function HeroImageScroller({
  images,
  intervalMs = 3000,
  promoIntervalMs,
  priority = false,
  channel = "hero",
}: {
  images: HeroSlide[];
  intervalMs?: number;
  /** How long a promo slide stays up; defaults to intervalMs. */
  promoIntervalMs?: number;
  priority?: boolean;
  /** Ties this carousel to the HeroCopy blocks that should fade during promo slides. */
  channel?: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (images.length <= 1) return;
    const isPromo = Boolean(images[activeIndex]?.promo);
    const timer = setTimeout(
      () => setActiveIndex((prev) => (prev + 1) % images.length),
      isPromo ? promoIntervalMs ?? intervalMs : intervalMs,
    );
    return () => clearTimeout(timer);
  }, [activeIndex, images, intervalMs, promoIntervalMs]);

  useEffect(() => {
    promoState[channel] = Boolean(images[activeIndex]?.promo);
    window.dispatchEvent(
      new CustomEvent(EVENT, { detail: { channel, promo: Boolean(images[activeIndex]?.promo) } }),
    );
  }, [activeIndex, images, channel]);

  return (
    <div className="relative h-full w-full">
      {images.map((img, i) => {
        const active = i === activeIndex;
        return (
          <div
            key={img.src}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              active ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
            aria-hidden={!active}
          >
            {img.promo ? (
              <Link href={img.promo.href} className="absolute inset-0 block bg-[#1e1712]" tabIndex={active ? 0 : -1}>
                <Image
                  src={img.src}
                  alt=""
                  fill
                  aria-hidden="true"
                  className="scale-110 object-cover opacity-60 blur-2xl"
                  sizes="100vw"
                />
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  priority={priority && i === 0}
                  className="object-contain"
                  sizes="100vw"
                />
              </Link>
            ) : (
              <Image
                src={img.src}
                alt={img.alt}
                fill
                priority={priority && i === 0}
                className="h-full w-full object-cover"
                sizes="100vw"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Wraps the hero headline, buttons and gradient so they fade out while the
 * carousel on the same channel shows a promo slide.
 */
export function HeroCopy({
  channel = "hero",
  className = "",
  children,
}: {
  channel?: string;
  className?: string;
  children: ReactNode;
}) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<{ channel: string; promo: boolean }>).detail;
      if (detail?.channel === channel) setHidden(detail.promo);
    };
    window.addEventListener(EVENT, onChange);
    if (channel in promoState) setHidden(promoState[channel]);
    return () => window.removeEventListener(EVENT, onChange);
  }, [channel]);

  return (
    <div
      className={`${className} transition-opacity duration-700 ${hidden ? "pointer-events-none opacity-0" : "opacity-100"}`}
      aria-hidden={hidden || undefined}
    >
      {children}
    </div>
  );
}
