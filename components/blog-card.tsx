import { Link } from "react-router-dom";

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
      className="block border rounded-lg overflow-hidden hover:border-primary transition-colors"
    >
      {header_image && (
        <div className="w-full aspect-video overflow-hidden bg-gray-100 dark:bg-gray-800">
          <img
            src={header_image}
            loading="lazy"
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <div className="p-4">
        <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-gray-400 mb-1">
          {date}
        </p>
        <h2 className="text-sm font-bold">{title}</h2>
      </div>
    </Link>
  );
}
