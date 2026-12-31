import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import DotGrid from "@/components/react-bits/dot-grid";
import HalftoneReveal from "@/components/react-bits/halftone-reveal";
import { Skeleton } from "@/components/ui/skeleton";
import type { Profile } from "@/lib/types";

const About = () => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("profile").select("*").eq("id", 1).single().then(({ data }) => {
      if (data) setProfile(data as Profile);
      setLoading(false);
    });
  }, []);

  if (!loading && !profile) return null;

  return (
    <section className="mb-14">
      <div className="relative pt-28 sm:pt-36 mb-10">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 -top-6 h-56 sm:h-72 lg:-top-12 [mask-image:linear-gradient(black_35%,transparent)]"
        >
          <DotGrid
            dotSize={2}
            gap={7}
            baseColor="#8a8a92"
            activeColor="#fcc800"
            proximity={110}
            shockRadius={260}
            opacity={0.7}
          />
        </div>
        <div className="relative flex items-end gap-4 sm:gap-6">
          <div className="relative size-28 sm:size-40 rounded-xl border border-gray-200 bg-background overflow-hidden shrink-0">
            {profile ? (
              <>
                {/* Stays under the canvas for screen readers and browsers without WebGL2. */}
                <img
                  src={profile.avatar_url}
                  alt={profile.name}
                  className="absolute inset-0 size-full object-cover"
                />
                {profile.avatar_url && (
                  <HalftoneReveal src={profile.avatar_url} cellSize={3.5} revealRadius={56} />
                )}
              </>
            ) : (
              <Skeleton className="size-full" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            {profile ? (
              <>
                <h1 className="text-3xl sm:text-5xl leading-none text-balance">{profile.name}</h1>
                <p className="text-sm text-gray-500 mt-3">{profile.position}</p>
              </>
            ) : (
              <>
                <Skeleton className="h-[60px] sm:h-24 w-full max-w-80" />
                <Skeleton className="h-4 w-32 mt-3" />
              </>
            )}
          </div>
        </div>
      </div>
      <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-gray-400 mb-4">
        01 — about
      </p>
      <div className="flex flex-col gap-3">
        {profile ? (
          profile.about_paragraphs.map((p, i) => (
            <p key={i} className="text-sm text-gray-500 leading-relaxed">{p}</p>
          ))
        ) : (
          <>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </>
        )}
      </div>
    </section>
  );
};

export default About;
