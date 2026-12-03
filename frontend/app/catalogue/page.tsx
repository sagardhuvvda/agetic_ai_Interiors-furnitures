"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LayoutGrid, List } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { FilterBar } from "@/components/DataTable";
import { ProductCard } from "@/components/DomainCards";
import { EmptyState } from "@/components/EmptyState";
import { Select } from "@/components/FormControls";
import { Modal } from "@/components/Overlay";
import { Skeleton } from "@/components/Skeleton";
import { CategoryChip } from "@/components/StatusChip";
import { listProducts } from "@/services/catalogue";
import { ProductItem, ServiceCategory } from "@/types";

const CATEGORIES: ("All" | ServiceCategory)[] = [
  "All",
  "Living Room",
  "Bedroom",
  "Wardrobe",
  "Kitchen",
  "Furniture",
];

/** Furniture catalogue page with search, category chips, grid/list toggle, and product detail modal. */
export default function CataloguePage() {
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<"All" | ServiceCategory>("All");
  const [sortBy, setSortBy] = useState<"name" | "category">("name");
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [selected, setSelected] = useState<ProductItem | null>(null);

  useEffect(() => {
    listProducts()
      .then(setProducts)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return products
      .filter((p) => {
        const matchCat = category === "All" || p.category === category;
        const q = search.toLowerCase();
        const matchSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q);
        return matchCat && matchSearch;
      })
      .sort((a, b) =>
        sortBy === "name"
          ? a.name.localeCompare(b.name)
          : a.category.localeCompare(b.category)
      );
  }, [products, category, search, sortBy]);

  return (
    <AppShell pageTitle="Furniture Catalogue">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6">
        <div className="space-y-1">
          <h2 className="font-serif-heading text-2xl font-semibold text-[var(--text)]">
            Furniture &amp; Modular Catalogue (Sample)
          </h2>
          <p className="text-sm text-[var(--muted)]">
            Prices and lead times are placeholders until supplied by the
            business owner.
          </p>
        </div>

        <FilterBar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search sofas, wardrobes, materials..."
        >
          <Select
            aria-label="Sort products"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "name" | "category")}
            className="w-36"
          >
            <option value="name">Sort: Name</option>
            <option value="category">Sort: Category</option>
          </Select>
          <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1">
            <button
              type="button"
              onClick={() => setLayout("grid")}
              aria-label="Grid view"
              className={`rounded-lg p-1.5 cursor-pointer ${
                layout === "grid"
                  ? "bg-[var(--primary)]/15 text-[var(--primary)]"
                  : "text-[var(--muted)]"
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setLayout("list")}
              aria-label="List view"
              className={`rounded-lg p-1.5 cursor-pointer ${
                layout === "list"
                  ? "bg-[var(--primary)]/15 text-[var(--primary)]"
                  : "text-[var(--muted)]"
              }`}
            >
              <List className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </FilterBar>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                category === cat
                  ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-fg)]"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:bg-[var(--surface-alt)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-72" />
            <Skeleton className="h-72" />
            <Skeleton className="h-72" />
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No matching items"
            description="Try clearing your search or selecting a different furniture category."
            actionLabel="Reset filters"
            onAction={() => {
              setSearch("");
              setCategory("All");
            }}
          />
        ) : (
          <div
            className={
              layout === "grid"
                ? "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
                : "space-y-3"
            }
          >
            {filtered.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                layout={layout}
                onViewDetails={setSelected}
              />
            ))}
          </div>
        )}
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name ?? "Product Details"}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-2">
              <CategoryChip category={selected.category} />
              <span className="text-xs text-[var(--muted)]">
                ID: {selected.id}
              </span>
            </div>
            <p className="text-[var(--muted)]">{selected.description}</p>
            <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)]/50 p-3.5 text-xs">
              <p>
                <strong>Material:</strong> {selected.material}
              </p>
              <p>
                <strong>Finishes:</strong> {selected.finishes.join(", ")}
              </p>
              <p>
                <strong>Dimensions:</strong> {selected.dimensionsPlaceholder}
              </p>
              <p>
                <strong>Price:</strong> {selected.priceLabel}
              </p>
              <p>
                <strong>Availability:</strong> {selected.availabilityLabel}
              </p>
            </div>
            <div className="flex flex-wrap justify-end gap-2">
              <Link
                href={`/?prompt=${encodeURIComponent(
                  `I want to ask about ${selected.name}`
                )}`}
                className="inline-flex h-9 items-center rounded-xl bg-[var(--primary)] px-4 text-xs font-medium text-[var(--primary-fg)]"
              >
                Ask about this
              </Link>
              <Link
                href={`/?prompt=${encodeURIComponent(
                  `Please prepare a quotation request for ${selected.name}`
                )}`}
                className="inline-flex h-9 items-center rounded-xl bg-[var(--accent)] px-4 text-xs font-medium text-[var(--accent-fg)]"
              >
                Request quotation
              </Link>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
