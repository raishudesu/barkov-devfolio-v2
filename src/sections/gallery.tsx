"use client";

import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { GalleryDialog } from "@/components/gallery-dialog";
import BounceCards from "@/components/react-bits/bounce-cards";
import { useIsMobile } from "@/hooks/use-mobile";
import { ArrowRight } from "@phosphor-icons/react";

interface GalleryItem {
  id: string;
  image_url: string;
  caption: string | null;
  description: string | null;
}

export default function GallerySection() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [selected, setSelected] = useState<GalleryItem | null>(null);
  const [inView, setInView] = useState(false);
  const isMobile = useIsMobile();

  const watch = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setInView(true);
      observer.disconnect();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    supabase
      .from("gallery")
      .select("*")
      .order("sort_order", { ascending: true })
      .limit(3)
      .then(({ data }) => {
        if (data) setItems(data);
      });
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="mt-16">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-gray-400">
          08 — gallery
        </p>
        <Link
          to="/gallery"
          className="text-[11px] font-mono uppercase tracking-[0.1em] text-gray-500 hover:text-primary flex items-center gap-1"
        >
          View all <ArrowRight size={12} />
        </Link>
      </div>

      {/* Mounts on scroll so the cards bounce in on screen and the photos stay lazy. */}
      <div ref={watch} className="h-52 md:h-72">
        {inView && (
          <BounceCards
            images={items.map((item) => ({
              src: item.image_url,
              alt: item.caption ?? "Gallery image",
            }))}
            style={{ width: "100%", height: "100%" }}
            cardSize={isMobile ? 150 : 210}
            spread={isMobile ? 70 : 180}
            pushDistance={isMobile ? 8 : 24}
            rotation={6}
            radius={12}
            borderColor="var(--card)"
            animationDelay={0.1}
            onCardClick={(index) => setSelected(items[index])}
          />
        )}
      </div>

      {selected && (
        <GalleryDialog
          open={!!selected}
          onOpenChange={(open: boolean) => {
            if (!open) setSelected(null);
          }}
          imageUrl={selected.image_url}
          caption={selected.caption}
          description={selected.description}
        />
      )}
    </section>
  );
}
