import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { ProjectCard } from "@/components/ProjectCard";
import { ProjectPreviewDialog } from "@/components/ProjectPreviewDialog";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CATEGORY_META,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from "@/data/projects";

type FilterCategory = "all" | ProjectCategory;

const VALID_CATEGORIES = new Set<FilterCategory>([
  "all",
  "video",
  "motion",
  "brand",
]);

export function WorkPage() {
  const { category } = useParams<{ category?: string }>();
  const navigate = useNavigate();
  const [activePreview, setActivePreview] = useState<ProjectItem | null>(null);

  const currentCategory: FilterCategory =
    category && VALID_CATEGORIES.has(category as FilterCategory)
      ? (category as FilterCategory)
      : "all";

  const meta = CATEGORY_META[currentCategory];
  const filteredProjects =
    currentCategory === "all"
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === currentCategory);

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
          <TabsList aria-label="Filter projects by category">
            <TabsTrigger value="all">All ({PROJECTS.length})</TabsTrigger>
            <TabsTrigger value="motion">
              Motion Design (
              {PROJECTS.filter((p) => p.category === "motion").length})
            </TabsTrigger>
            <TabsTrigger value="video">
              Video Editing (
              {PROJECTS.filter((p) => p.category === "video").length})
            </TabsTrigger>
            <TabsTrigger value="brand">
              Brand ({PROJECTS.filter((p) => p.category === "brand").length})
            </TabsTrigger>
          </TabsList>
        </Tabs>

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

      <ProjectPreviewDialog
        project={activePreview}
        open={Boolean(activePreview)}
        onOpenChange={(open) => {
          if (!open) setActivePreview(null);
        }}
      />
    </section>
  );
}
