"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Card } from "@/components/Card";
import { ServiceCard } from "@/components/DomainCards";
import { Skeleton } from "@/components/Skeleton";
import { listServices } from "@/services/catalogue";
import { ServiceItem } from "@/types";

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Tell us your idea",
    desc: "Share your room type, style preferences, or furniture requirements in chat.",
  },
  {
    step: "2",
    title: "Site visit & measurements",
    desc: "Request a site visit. Dates are confirmed only after team approval.",
  },
  {
    step: "3",
    title: "Quotation & approval",
    desc: "Our team reviews and approves your custom quotation before sharing.",
  },
  {
    step: "4",
    title: "Execution & installation",
    desc: "Track fabrication, delivery, and installation milestones in My Projects.",
  },
];

/** Services overview page with category cards and 4-step process strip. */
export default function ServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listServices()
      .then(setServices)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell pageTitle="Explore Services">
      <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6">
        <div className="space-y-2">
          <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)] sm:text-3xl">
            Interior Design &amp; Custom Furniture Services
          </h2>
          <p className="max-w-2xl text-sm text-[var(--muted)]">
            Browse our core services. Select any category to prefill a
            conversation with our AI design assistant. Sample timelines and
            details are shown until owner confirmation.
          </p>
        </div>

        <section aria-label="How it works">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
            How it works
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item) => (
              <Card key={item.step} className="space-y-1.5 p-4">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[var(--primary)]/12 text-xs font-bold text-[var(--primary)]">
                  {item.step}
                </span>
                <h4 className="text-sm font-semibold text-[var(--text)]">
                  {item.title}
                </h4>
                <p className="text-xs text-[var(--muted)]">{item.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        <section aria-label="Service categories">
          {loading ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-64" />
              <Skeleton className="h-64" />
              <Skeleton className="h-64" />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {services.map((srv) => (
                <ServiceCard key={srv.id} service={srv} />
              ))}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
