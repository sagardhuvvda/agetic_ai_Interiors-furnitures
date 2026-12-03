"use client";

import React from "react";
import {
  Armchair,
  BedDouble,
  ClipboardCheck,
  DoorClosed,
  MapPin,
  Sofa,
  UtensilsCrossed,
} from "lucide-react";
import { CONVERSATION_STARTERS } from "@/mocks/data";

const ICONS = {
  Sofa,
  UtensilsCrossed,
  DoorClosed,
  BedDouble,
  Armchair,
  MapPin,
  ClipboardCheck,
};

const ICON_COLORS: Record<string, string> = {
  "Living Room": "bg-[#0E8F83]/12 text-[#0E8F83] dark:text-[#2DD4BF]",
  Kitchen: "bg-[#E2674A]/12 text-[#E2674A] dark:text-[#FF8A6B]",
  Wardrobe: "bg-[#7C5CFC]/12 text-[#7C5CFC] dark:text-[#9F86FF]",
  Bedroom: "bg-[#E8508A]/12 text-[#E8508A] dark:text-[#FF7AAE]",
  Furniture: "bg-[#F2B33D]/18 text-[#B57B0D] dark:text-[#FBC85A]",
  Residential: "bg-[#3B9EFF]/12 text-[#3B9EFF] dark:text-[#62B4FF]",
  Commercial: "bg-[#0E8F83]/12 text-[#0E8F83] dark:text-[#2DD4BF]",
};

/** Seven colourful conversation starter cards shown on a fresh chat. */
export function StarterCards({
  onSelect,
}: {
  onSelect: (prompt: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
      {CONVERSATION_STARTERS.map((item) => {
        const Icon = ICONS[item.iconName];
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.label)}
            className="hover-lift flex items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 text-left hover:bg-[var(--surface-alt)]/50 cursor-pointer"
          >
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                ICON_COLORS[item.category] ?? ICON_COLORS.Residential
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-xs font-medium text-[var(--text)] sm:text-sm">
              {item.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
