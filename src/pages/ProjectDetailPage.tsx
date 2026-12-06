import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";

import { LiveMotionStage } from "@/components/LiveMotionStage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PROJECTS } from "@/data/projects";

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const projectIndex = PROJECTS.findIndex((item) => item.slug === slug);
  const project = projectIndex >= 0 ? PROJECTS[projectIndex] : null;

  if (!project) {
    return (
      <section className="py-24">
        <div className="container max-w-xl text-center">
          <h1 className="font-display text-3xl font-bold">Project not found</h1>
          <p className="mt-3 text-muted-foreground">
            That project link may have moved or been renamed.
          </p>
          <Button asChild className="mt-6">
            <Link to="/work">Back to all work</Link>
          </Button>
        </div>
      </section>
    );
  }

  const nextProject = PROJECTS[(projectIndex + 1) % PROJECTS.length];

  return (
    <section className="py-14 sm:py-20">
      <div className="container space-y-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Button asChild variant="ghost" size="sm" className="-ml-3">
            <Link to={`/work/${project.category}`}>
              <ArrowLeft className="h-4 w-4" />
              Back to {project.tag}
            </Link>
          </Button>

          <Badge variant="secondary">{project.tag}</Badge>
        </div>

        <div className="max-w-3xl">
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-5xl">
            {project.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground sm:text-lg">
            {project.description}
          </p>
        </div>

        {/* Interactive Live Player */}
        <LiveMotionStage project={project} mode="stage" autoPlay />

        {/* Project Details Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="aurora-card lg:col-span-2">
            <CardContent className="space-y-6 p-7">
              <div>
                <h2 className="font-display text-xl font-semibold">
                  Deliverables
                </h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {project.deliverables.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2.5 text-sm text-foreground"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <Separator />

              <div>
                <h2 className="font-display text-xl font-semibold">
                  Tools &amp; Pipeline
                </h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.tools.map((tool) => (
                    <Badge key={tool} variant="secondary">
                      {tool}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="aurora-card">
            <CardContent className="flex h-full flex-col justify-between gap-6 p-7">
              <dl className="space-y-4 text-sm">
                <div>
                  <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                    Client
                  </dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {project.client}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                    Year
                  </dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {project.year}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs uppercase tracking-wider text-muted-foreground">
                    Runtime &amp; Format
                  </dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {project.duration} • {project.aspectRatio}
                  </dd>
                </div>
              </dl>

              <Button asChild className="w-full">
                <Link
                  to={`/contact?project=${encodeURIComponent(project.title)}`}
                >
                  Request similar work
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Next Project */}
        <div className="aurora-card flex items-center justify-between rounded-lg border p-6">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">
              Next project
            </p>
            <p className="mt-1 font-display text-lg font-semibold">
              {nextProject.title}
            </p>
          </div>
          <Button asChild variant="outline">
            <Link to={`/work/project/${nextProject.slug}`}>
              View next
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
