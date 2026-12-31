import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Skeleton } from "@/components/ui/skeleton";
import type { Project } from "@/lib/types";
import FeaturedProjects from "./components/featured-projects";
import { ArrowRight } from "@phosphor-icons/react";

const FEATURED_COUNT = 3;

const Projects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("projects")
      .select("*")
      .order("sort_order", { ascending: true })
      .limit(FEATURED_COUNT)
      .then(({ data }) => {
        if (data) setProjects(data as Project[]);
        setLoading(false);
      });
  }, []);

  return (
    <section className="mb-14">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-gray-400">
          03 — featured projects
        </p>
        <Link
          to="/projects"
          className="text-[11px] font-mono uppercase tracking-[0.1em] text-gray-500 hover:text-primary flex items-center gap-1"
        >
          View all <ArrowRight size={12} />
        </Link>
      </div>
      {loading ? (
        <Skeleton className="h-[420px] w-full rounded-xl" />
      ) : (
        projects.length > 0 && <FeaturedProjects projects={projects} />
      )}
    </section>
  );
};

export default Projects;
