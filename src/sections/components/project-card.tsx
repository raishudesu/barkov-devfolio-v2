import SpotlightCard from "@/components/react-bits/spotlight-card";
import { Badge } from "@/components/ui/badge";
import { ArrowSquareOut } from "@phosphor-icons/react";

const ProjectCard = ({
  title,
  description,
  techStack,
  imageLink,
  link,
}: {
  title: string;
  description: string;
  techStack: string[];
  imageLink?: string;
  link: string;
}) => {
  return (
    <article>
      <SpotlightCard className="rounded-xl p-5" spotlightColor="var(--primary)" intensity={0.08}>
        <div className="flex items-start gap-4">
          {imageLink && (
            <div className="size-10 shrink-0 rounded-lg border border-gray-200 overflow-hidden">
              <img
                src={imageLink}
                alt={title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-sm font-bold">{title}</h3>
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 text-gray-400 hover:text-foreground transition-colors mt-0.5"
                aria-label={`${title} ↗`}
              >
                <ArrowSquareOut size={14} />
              </a>
            </div>
            <p className="text-sm text-gray-500 mt-1 leading-relaxed">
              {description}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {techStack.map((tech) => (
                <Badge
                  key={tech}
                  variant={"outline"}
                  className="rounded-lg px-3 py-3 hover:border-primary"
                >
                  {tech}
                </Badge>
              ))}
            </div>
          </div>
        </div>
      </SpotlightCard>
    </article>
  );
};

export default ProjectCard;
