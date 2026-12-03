"use client";

import React from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { PLACEHOLDER_BUSINESS_INFO } from "@/mocks/data";
import { Logo } from "./Logo";

/** Four-column site footer (or slim one-line disclaimer on the chat page). */
export function Footer({ slim = false }: { slim?: boolean }) {
  if (slim) {
    return (
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]/70 px-4 py-2 text-center text-[11px] text-[var(--muted)]">
        AI assistant can make mistakes; important quotes are confirmed by our
        team. •{" "}
        <Link href="/contact" className="text-[var(--primary)] hover:underline">
          Contact &amp; Site Visit
        </Link>{" "}
        •{" "}
        <Link href="/services" className="text-[var(--primary)] hover:underline">
          Services
        </Link>
      </footer>
    );
  }

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface)] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Logo />
            <p className="text-xs leading-relaxed text-[var(--muted)]">
              Thoughtful interior design, modular kitchens, custom wardrobes,
              and handcrafted furniture tailored to your home and workspace.
            </p>
            <div className="flex flex-wrap gap-2 text-xs text-[var(--muted)]">
              <span className="rounded-lg border border-[var(--border)] px-2 py-1">
                Instagram [Placeholder]
              </span>
              <span className="rounded-lg border border-[var(--border)] px-2 py-1">
                Pinterest [Placeholder]
              </span>
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
              Quick links
            </h2>
            <ul className="space-y-2 text-xs text-[var(--muted)]">
              <li>
                <Link href="/" className="hover:text-[var(--primary)]">
                  Home / AI Assistant
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-[var(--primary)]">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/catalogue" className="hover:text-[var(--primary)]">
                  Furniture Catalogue
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--primary)]">
                  Contact &amp; Site Visit
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
              Customer area
            </h2>
            <ul className="space-y-2 text-xs text-[var(--muted)]">
              <li>
                <Link href="/enquiries" className="hover:text-[var(--primary)]">
                  My Enquiries
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-[var(--primary)]">
                  My Projects
                </Link>
              </li>
              <li>
                <Link
                  href="/quotations"
                  className="hover:text-[var(--primary)]"
                >
                  My Quotations
                </Link>
              </li>
              <li>
                <Link href="/invoices" className="hover:text-[var(--primary)]">
                  My Invoices
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-xs text-[var(--muted)]">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[var(--text)]">
              Contact
            </h2>
            <p>Phone: {PLACEHOLDER_BUSINESS_INFO.phone}</p>
            <p>Email: {PLACEHOLDER_BUSINESS_INFO.email}</p>
            <p>Address: {PLACEHOLDER_BUSINESS_INFO.address}</p>
            <p>Hours: {PLACEHOLDER_BUSINESS_INFO.workingHours}</p>
            <div className="pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-alt)] px-2.5 py-1 text-[11px] font-medium text-[var(--text)]">
                <MessageCircle className="h-3.5 w-3.5 text-[var(--sky)]" aria-hidden="true" />
                Telegram Bot [Placeholder]
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-[var(--border)] pt-6 text-xs text-[var(--muted)] sm:flex-row sm:items-center sm:justify-between">
          <p>
            AI assistant can make mistakes; important quotes are confirmed by
            our team.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <span>Privacy Policy [Placeholder]</span>
            <span>Terms of Service [Placeholder]</span>
            <span>
              &copy; {new Date().getFullYear()} Interiors And Furniture
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
