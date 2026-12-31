import { useRef, useState } from "react";
import CardSwap, { Card, type CardSwapHandle } from "@/components/react-bits/card-swap";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";
import type { Project } from "@/lib/types";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "@phosphor-icons/react";

const FeaturedProjects = ({ projects }: { projects: Project[] }) => {
  const deck = useRef<CardSwapHandle>(null);
  const isMobile = useIsMobile();
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  return (
    <div>
      {/* Clips the card that drops out, and keeps the deck's z-indexes below the header. */}
      <div
        className="isolate overflow-hidden"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <CardSwap
          ref={deck}
          ariaLabel="Featured projects"
          width={isMobile ? 270 : 480}
          height={isMobile ? 310 : 290}
          cardDistance={isMobile ? 12 : 48}
          verticalDistance={64}
          skewAmount={isMobile ? 0 : 3}
          hoverSpread={isMobile ? 0 : 0.12}
          visibleCards={3}
          delay={5000}
          autoplay={playing && !focused}
          cardRadius={16}
          onChange={setActive}
        >
          {projects.map((project, i) => (
            <Card key={project.id} inert={i !== active} className="flex flex-col px-5 pt-2 pb-5 sm:px-6 sm:pb-6">
              {/* Short enough to stay readable on the cards stacked behind. */}
              <div className="flex h-7 shrink-0 items-center justify-between gap-3">
                <h3 className="min-w-0 truncate text-base leading-normal">{project.title}</h3>
                <a
                  href={project.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  draggable={false}
                  aria-label={`Visit ${project.title}`}
                  className="flex shrink-0 items-center gap-1 py-1 text-[11px] font-mono uppercase tracking-[0.1em] text-gray-500 hover:text-foreground transition-colors"
                >
                  Visit <ArrowUpRight size={12} />
                </a>
              </div>
              {project.image_url && (
                <img
                  src={project.image_url}
                  alt=""
                  draggable={false}
                  className="mt-5 size-14 shrink-0 rounded-lg border border-gray-200 object-cover"
                />
              )}
              <p className="mt-4 text-sm text-gray-500 leading-relaxed line-clamp-5 sm:line-clamp-3">
                {project.description}
              </p>
              <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
                {project.tech_stack.map((tech) => (
                  <Badge key={tech} variant="outline" className="rounded-lg px-3 py-3">
                    {tech}
                  </Badge>
                ))}
              </div>
            </Card>
          ))}
        </CardSwap>
      </div>

      {projects.length > 1 && (
        <div className="flex items-center justify-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Previous project" onClick={() => deck.current?.prev()}>
            <ArrowLeft size={14} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={playing ? "Pause slideshow" : "Play slideshow"}
            onClick={() => setPlaying(!playing)}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
          </Button>
          <Button variant="ghost" size="icon" aria-label="Next project" onClick={() => deck.current?.next()}>
            <ArrowRight size={14} />
          </Button>
        </div>
      )}
    </div>
  );
};

export default FeaturedProjects;
