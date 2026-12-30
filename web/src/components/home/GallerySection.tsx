"use client";

import { useCallback, useState } from "react";
import { Modal } from "antd";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import AppImage from "@/components/common/AppImage";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { FALLBACK_IMAGES } from "@/utils/fallbacks";
import type { GalleryItem } from "@/types";

interface GallerySectionProps {
  gallery: GalleryItem[];
}

function tileClasses(index: number) {
  switch (index % 7) {
    case 0:
      return "md:col-span-2 md:row-span-2";
    case 3:
      return "md:col-span-2";
    default:
      return "";
  }
}

export default function GallerySection({ gallery }: GallerySectionProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const active = activeIndex !== null ? gallery[activeIndex] : null;

  const showPrev = useCallback(() => {
    setActiveIndex((current) =>
      current === null
        ? null
        : (current - 1 + gallery.length) % gallery.length
    );
  }, [gallery.length]);

  const showNext = useCallback(() => {
    setActiveIndex((current) =>
      current === null ? null : (current + 1) % gallery.length
    );
  }, [gallery.length]);

  if (gallery.length === 0) return null;

  return (
    <section id="gallery" className="bg-ink py-24 md:py-32">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <SectionHeading
            eyebrow="Gallery"
            title="Inside The Gym"
            description="A look at the space, the equipment and the energy you'll train in every day."
          />
        </Reveal>

        <div className="mt-14 grid auto-rows-[190px] grid-cols-2 gap-3 md:grid-cols-4 md:auto-rows-[200px]">
          {gallery.map((item, index) => (
            <Reveal
              key={item._id}
              delay={(index % 4) * 0.06}
              className={tileClasses(index)}
            >
              <button
                type="button"
                onClick={() => setActiveIndex(index)}
                className="group relative block h-full w-full overflow-hidden border border-white/10 bg-card text-left"
                aria-label={`Open image: ${item.title || "Gallery image"}`}
              >
                <AppImage
                  src={item.image}
                  fallback={FALLBACK_IMAGES.gallery}
                  alt={item.title || "Gym gallery image"}
                  fill
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
                <span
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-95"
                  aria-hidden="true"
                />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                  <span>
                    {item.category && (
                      <span className="block text-[9px] font-bold uppercase tracking-[0.22em] text-accent">
                        {item.category}
                      </span>
                    )}
                    {item.title && (
                      <span className="mt-1 block font-display text-2xl leading-none text-white">
                        {item.title}
                      </span>
                    )}
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-white/25 bg-black/35 text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <Expand size={15} aria-hidden="true" />
                  </span>
                </span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      <Modal
        open={activeIndex !== null}
        onCancel={() => setActiveIndex(null)}
        footer={null}
        centered
        width={1080}
        closeIcon={<X size={20} className="text-white" aria-hidden="true" />}
        styles={{
          body: { padding: 0 },
          container: { padding: 0, overflow: "hidden", background: "#101110" },
        }}
      >
        {active && (
          <figure className="relative">
            <div className="relative aspect-[16/10] w-full bg-black">
              <AppImage
                src={active.image}
                fallback={FALLBACK_IMAGES.gallery}
                alt={active.title || "Gym gallery image"}
                fill
                sizes="90vw"
                className="object-contain"
              />
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous image"
                    className="absolute top-1/2 left-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-black/50 text-white transition-colors hover:border-accent hover:text-accent"
                  >
                    <ChevronLeft size={20} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next image"
                    className="absolute top-1/2 right-4 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-white/20 bg-black/50 text-white transition-colors hover:border-accent hover:text-accent"
                  >
                    <ChevronRight size={20} aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
            {(active.title || active.category) && (
              <figcaption className="flex items-center justify-between gap-4 border-t border-white/10 bg-surface px-5 py-4">
                <div>
                  {active.title && (
                    <div className="font-display text-2xl leading-none text-white">
                      {active.title}
                    </div>
                  )}
                  {active.category && (
                    <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.22em] text-accent">
                      {active.category}
                    </div>
                  )}
                </div>
                <span className="text-[11px] font-semibold tracking-[0.2em] text-muted">
                  {String((activeIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                  {String(gallery.length).padStart(2, "0")}
                </span>
              </figcaption>
            )}
          </figure>
        )}
      </Modal>
    </section>
  );
}
