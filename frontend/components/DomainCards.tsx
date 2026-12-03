"use client";

import React from "react";
import Link from "next/link";
import { Armchair, ArrowRight, Clock, MapPin, MessageSquare } from "lucide-react";
import { ApprovalItem, ProductItem, Project, ServiceItem } from "@/types";
import { Button } from "./Button";
import { Card } from "./Card";
import { CategoryChip, StatusChip } from "./StatusChip";
import { ProgressBar } from "./Stepper";
import { formatDate } from "@/lib/utils";

/** Service card for the Services page with prefilled chat trigger. */
export function ServiceCard({ service }: { service: ServiceItem }) {
  return (
    <Card className="flex flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <CategoryChip category={service.category} />
          <span className="text-[11px] font-medium text-[var(--muted)]">
            Sample
          </span>
        </div>
        <h3 className="font-serif-heading text-lg font-semibold text-[var(--text)]">
          {service.title}
        </h3>
        <p className="text-sm text-[var(--muted)]">{service.shortDescription}</p>
        <ul className="space-y-1 text-xs text-[var(--text)]">
          {service.highlights.map((h) => (
            <li key={h} className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" />
              <span>{h}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t border-[var(--border)] pt-3">
        <p className="mb-3 flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Timeline: {service.typicalTimeline}</span>
        </p>
        <Link
          href={`/?prompt=${encodeURIComponent(service.starterPrompt)}`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-medium text-[var(--primary-fg)] transition-opacity hover:opacity-90"
        >
          <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
          Ask the assistant
        </Link>
      </div>
    </Card>
  );
}

/** Furniture catalogue product card with honest price placeholders. */
export function ProductCard({
  product,
  layout = "grid",
  onViewDetails,
}: {
  product: ProductItem;
  layout?: "grid" | "list";
  onViewDetails: (product: ProductItem) => void;
}) {
  return (
    <Card
      className={
        layout === "list"
          ? "flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
          : "flex flex-col justify-between gap-4"
      }
    >
      <div className={layout === "list" ? "flex items-center gap-4" : "space-y-3"}>
        <div
          className={
            layout === "list"
              ? "flex h-24 w-28 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--primary)]/15 to-[var(--accent)]/15 text-[var(--primary)]"
              : "flex h-40 w-full items-center justify-center rounded-xl bg-gradient-to-br from-[var(--primary)]/15 to-[var(--accent)]/15 text-[var(--primary)]"
          }
        >
          <div className="flex flex-col items-center gap-1 text-center px-2">
            <Armchair className="h-7 w-7" aria-hidden="true" />
            <span className="text-[10px] font-medium text-[var(--muted)]">
              Image placeholder
            </span>
          </div>
        </div>
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryChip category={product.category} />
            {product.customisable && (
              <span className="rounded-full bg-[var(--surface-alt)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted)]">
                Customisable
              </span>
            )}
          </div>
          <h3 className="font-serif-heading text-base font-semibold text-[var(--text)]">
            {product.name}
          </h3>
          <p className="text-xs text-[var(--muted)]">{product.material}</p>
          <p className="text-xs font-medium text-[var(--text)]">
            Price: {product.priceLabel}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onViewDetails(product)}
        >
          Details
        </Button>
        <Link
          href={`/?prompt=${encodeURIComponent(
            `I want to know more about ${product.name}`
          )}`}
          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--primary)] px-3 text-xs font-medium text-[var(--primary-fg)] hover:opacity-90"
        >
          Ask about this
        </Link>
        <Link
          href={`/?prompt=${encodeURIComponent(
            `I would like to request a quotation for ${product.name}`
          )}`}
          className="inline-flex h-8 items-center gap-1 rounded-lg bg-[var(--accent)] px-3 text-xs font-medium text-[var(--accent-fg)] hover:opacity-90"
        >
          Request quotation
        </Link>
      </div>
    </Card>
  );
}

/** Project summary card showing progress bar and current stage. */
export function ProjectCard({
  project,
  onSelect,
}: {
  project: Project;
  onSelect: (project: Project) => void;
}) {
  return (
    <Card className="flex flex-col justify-between gap-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CategoryChip category={project.serviceCategory} />
          <StatusChip status={project.status} />
        </div>
        <h3 className="font-serif-heading text-lg font-semibold text-[var(--text)]">
          {project.title}
        </h3>
        <p className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{project.location}</span>
          <span>•</span>
          <span>Stage: {project.currentStage}</span>
        </p>
      </div>

      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-[var(--muted)]">Overall progress</span>
          <span className="font-medium text-[var(--text)]">
            {project.progressPercent}%
          </span>
        </div>
        <ProgressBar percent={project.progressPercent} />
      </div>

      <div className="flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs">
        <span className="text-[var(--muted)]">ID: {project.id}</span>
        <Button variant="ghost" size="sm" onClick={() => onSelect(project)}>
          View timeline
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      </div>
    </Card>
  );
}

/** Owner approval queue item card. */
export function ApprovalCard({
  item,
  selected,
  onSelect,
}: {
  item: ApprovalItem;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`hover-lift w-full rounded-2xl border p-4 text-left cursor-pointer ${
        selected
          ? "border-[var(--primary)] bg-[var(--primary)]/10 ring-1 ring-[var(--primary)]/40"
          : "border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-alt)]/50"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-md bg-[var(--violet)]/12 px-2 py-0.5 text-[11px] font-semibold text-[var(--violet)]">
          {item.type}
        </span>
        <StatusChip status={item.status} />
      </div>
      <h3 className="mt-2 text-sm font-semibold text-[var(--text)]">
        {item.projectTitle}
      </h3>
      <p className="mt-0.5 text-xs text-[var(--muted)]">
        {item.customerName} • {item.referenceId}
      </p>
      <p className="mt-2 text-[11px] text-[var(--muted)]">
        Requested {formatDate(item.requestedAt)} by {item.requestedByAgent}
      </p>
    </button>
  );
}
