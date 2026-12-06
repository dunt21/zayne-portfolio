import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";

import { LiveMotionStage } from "@/components/LiveMotionStage";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { ProjectItem } from "@/data/projects";

interface ProjectPreviewDialogProps {
  project: ProjectItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProjectPreviewDialog({
  project,
  open,
  onOpenChange,
}: ProjectPreviewDialogProps) {
  if (!project) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl border-white/15 bg-card p-5 sm:p-6">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <Badge variant="secondary">{project.tag}</Badge>
            <span className="text-xs text-muted-foreground">
              {project.client} • {project.year}
            </span>
          </div>
          <DialogTitle className="pt-1 text-2xl">{project.title}</DialogTitle>
          <DialogDescription>{project.description}</DialogDescription>
        </DialogHeader>

        <LiveMotionStage project={project} mode="stage" autoPlay />

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex flex-wrap gap-2">
            {project.tools.map((tool) => (
              <Badge key={tool} variant="outline" className="text-xs">
                {tool}
              </Badge>
            ))}
          </div>

          <div className="flex flex-wrap gap-2.5">
            {project.slug !== "showreel-2025" && (
              <Button asChild variant="outline" size="sm">
                <Link
                  to={`/work/project/${project.slug}`}
                  onClick={() => onOpenChange(false)}
                >
                  Full case study
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </Button>
            )}
            <Button asChild size="sm">
              <Link
                to={`/contact?project=${encodeURIComponent(project.title)}`}
                onClick={() => onOpenChange(false)}
              >
                Book similar project
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
