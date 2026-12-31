import { Link } from "react-router-dom";
import SpotlightCard from "@/components/react-bits/spotlight-card";

interface BlogCardProps {
  title: string;
  slug: string;
  header_image?: string | null;
  created_at: string;
}

export function BlogCard({
  title,
  slug,
  header_image,
  created_at,
}: BlogCardProps) {
  const date = new Date(created_at).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <Link
      to={`/blog/${slug}`}
      className="group block rounded-xl"
    >
      <SpotlightCard className="rounded-xl p-0" spotlightColor="var(--primary)" intensity={0.08}>
        {header_image && (
          <div className="w-full aspect-video overflow-hidden bg-gray-100 dark:bg-gray-800">
            <img
              src={header_image}
              loading="lazy"
              alt={title}
              className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
            />
          </div>
        )}
        <div className="p-4">
          <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-gray-400 mb-1">
            {date}
          </p>
          <h2 className="text-sm font-bold">{title}</h2>
        </div>
      </SpotlightCard>
    </Link>
  );
}
