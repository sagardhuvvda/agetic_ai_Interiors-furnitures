"use client";

import React, { useEffect, useState } from "react";
import { FileText } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/Card";
import { ProjectCard } from "@/components/DomainCards";
import { Skeleton } from "@/components/Skeleton";
import { StatusChip } from "@/components/StatusChip";
import { ProjectStepper, Timeline } from "@/components/Stepper";
import { listProjects } from "@/services/projects";
import { Project } from "@/types";

/** Customer projects page with 7-stage stepper, progress bar, documents, and timeline. */
export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selected, setSelected] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listProjects()
      .then((items) => {
        setProjects(items);
        if (items.length > 0) setSelected(items[0]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell pageTitle="My Projects">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="space-y-1">
          <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
            My Projects (Sample)
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Follow each project from enquiry and site visit through execution
            and installation.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Skeleton className="h-52" />
            <Skeleton className="h-52" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {projects.map((p) => (
                <ProjectCard key={p.id} project={p} onSelect={setSelected} />
              ))}
            </div>

            {selected && (
              <Card className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
                  <div>
                    <p className="text-xs font-semibold text-[var(--muted)]">
                      {selected.id} • Expected timeline:{" "}
                      {selected.expectedTimeline}
                    </p>
                    <h3 className="mt-1 font-serif-heading text-xl font-semibold text-[var(--text)]">
                      {selected.title}
                    </h3>
                  </div>
                  <StatusChip status={selected.status} />
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Project stage
                  </h4>
                  <ProjectStepper currentStage={selected.currentStage} />
                </div>

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div>
                    <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                      Timeline
                    </h4>
                    <Timeline events={selected.timeline} />
                  </div>
                  <div>
                    <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                      Documents (Sample)
                    </h4>
                    <div className="space-y-2">
                      {selected.documents.map((doc) => (
                        <div
                          key={doc.name}
                          className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]/40 px-3.5 py-2.5 text-xs"
                        >
                          <div className="flex items-center gap-2.5">
                            <FileText
                              className="h-4 w-4 text-[var(--primary)]"
                              aria-hidden="true"
                            />
                            <div>
                              <p className="font-medium text-[var(--text)]">
                                {doc.name}
                              </p>
                              <p className="text-[11px] text-[var(--muted)]">
                                {doc.type} • {doc.updatedAt}
                              </p>
                            </div>
                          </div>
                          <span className="text-[11px] text-[var(--muted)]">
                            Preview only
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
