import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import { ProjectCard } from "@/components/ProjectCard";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CATEGORY_META,
  CATEGORY_SUBFOLDERS,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from "@/data/projects";
import { cn } from "@/lib/utils";

const ProjectPreviewDialog = lazy(() =>
  import("@/components/ProjectPreviewDialog").then((m) => ({
    default: m.ProjectPreviewDialog,
  }))
);

type FilterCategory = "all" | ProjectCategory;

const VALID_CATEGORIES = new Set<FilterCategory>([
  "all",
  "video",
  "motion",
  "graphic",
  "led",
]);

export function WorkPage() {
  const { category } = useParams<{ category?: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [activePreview, setActivePreview] = useState<ProjectItem | null>(null);
  const [activeSubFolder, setActiveSubFolder] = useState<string>("all");

  const resolvedParam = category === "brand" ? "graphic" : category;
  const currentCategory: FilterCategory =
    resolvedParam && VALID_CATEGORIES.has(resolvedParam as FilterCategory)
      ? (resolvedParam as FilterCategory)
      : "all";

  const subFolders = useMemo(
    () =>
      currentCategory === "all"
        ? []
        : CATEGORY_SUBFOLDERS[currentCategory],
    [currentCategory]
  );

  useEffect(() => {
    const requestedSub = searchParams.get("sub");
    if (requestedSub && subFolders.includes(requestedSub)) {
      setActiveSubFolder(requestedSub);
      return;
    }
    setActiveSubFolder("all");
  }, [currentCategory, searchParams, subFolders]);

  const meta = CATEGORY_META[currentCategory];

  const categoryProjects = useMemo(
    () =>
      currentCategory === "all"
        ? PROJECTS
        : PROJECTS.filter((project) => project.category === currentCategory),
    [currentCategory]
  );

  const filteredProjects = useMemo(() => {
    if (activeSubFolder === "all") return categoryProjects;
    return categoryProjects.filter(
      (project) => project.subCategory === activeSubFolder
    );
  }, [categoryProjects, activeSubFolder]);

  const handleCategoryChange = (value: string) => {
    if (value === "all") {
      navigate("/work");
      return;
    }
    navigate(`/work/${value}`);
  };

  return (
    <section className="py-16 sm:py-20">
      <div className="container">
        <div className="max-w-2xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Portfolio
          </p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
            {meta.title}
          </h1>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">
            {meta.description}
          </p>
        </div>

        <Tabs
          value={currentCategory}
          onValueChange={handleCategoryChange}
          className="mt-10"
        >
          <TabsList
            aria-label="Filter projects by category"
            className="flex h-auto flex-wrap justify-start gap-2 rounded-none border-0 bg-transparent p-0"
          >
            <TabsTrigger value="all">All ({PROJECTS.length})</TabsTrigger>
            <TabsTrigger value="video">
              Video Editing (
              {PROJECTS.filter((p) => p.category === "video").length})
            </TabsTrigger>
            <TabsTrigger value="motion">
              Motion Design (
              {PROJECTS.filter((p) => p.category === "motion").length})
            </TabsTrigger>
            <TabsTrigger value="graphic">
              Graphic Design (
              {PROJECTS.filter((p) => p.category === "graphic").length})
            </TabsTrigger>
            <TabsTrigger value="led">
              LED Visuals ({PROJECTS.filter((p) => p.category === "led").length})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Subfolder Filter Pills for Categories with Nested Folders */}
        {subFolders.length > 0 && (
          <div
            role="group"
            aria-label={`Filter ${meta.label} by subfolder`}
            className="mt-5 flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setActiveSubFolder("all")}
              className={cn(
                "rounded-full border px-4 py-1.5 text-xs font-medium transition-colors",
                activeSubFolder === "all"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-white/10 bg-secondary text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              All {meta.label} ({categoryProjects.length})
            </button>
            {subFolders.map((sub) => {
              const count = categoryProjects.filter(
                (p) => p.subCategory === sub
              ).length;
              const isSelected = activeSubFolder === sub;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setActiveSubFolder(sub)}
                  className={cn(
                    "rounded-full border px-4 py-1.5 text-xs font-medium transition-colors",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-white/10 bg-secondary text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  )}
                >
                  {sub} ({count})
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-10 grid gap-x-7 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.slug}
              project={project}
              onPreview={setActivePreview}
            />
          ))}
        </div>
      </div>

      {activePreview && (
        <Suspense fallback={null}>
          <ProjectPreviewDialog
            project={activePreview}
            open={Boolean(activePreview)}
            onOpenChange={(open) => {
              if (!open) setActivePreview(null);
            }}
          />
        </Suspense>
      )}
    </section>
  );
}
