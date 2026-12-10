"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Icon from "../Icon";
import type { EngineMenuGroup } from "@/lib/navMenu";

export function EngineBrandCards({ groups }: { groups: EngineMenuGroup[] }) {
  const [openGroups, setOpenGroups] = useState<Set<string>>(() => new Set(groups.map((group) => group.id)));

  const toggleGroup = (id: string) => {
    setOpenGroups((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
      {groups.map((group) => {
        const isOpen = openGroups.has(group.id);
        const listId = `engine-brand-list-${group.id}`;
        return (
          <section
            key={group.id}
            data-catalogue-group
            className={`en-engine-brand-card flex min-w-0 self-start flex-col overflow-hidden rounded-lg border border-white/10 bg-[#0d1425] ${isOpen ? "h-[430px]" : "h-auto"}`}
          >
            <button
              type="button"
              aria-label={`${isOpen ? "Collapse" : "Expand"} ${group.label} engine list`}
              aria-expanded={isOpen}
              aria-controls={listId}
              title={`${isOpen ? "Collapse" : "Expand"} ${group.label} engine list`}
              onClick={() => toggleGroup(group.id)}
              className="en-engine-brand-summary flex min-h-[42px] w-full shrink-0 cursor-pointer items-center gap-2.5 border-b border-white/10 bg-[#101a2d] px-3 py-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-400"
            >
              {group.logo && <Image src={group.logo} alt="" aria-hidden="true" width={26} height={26} className="h-[26px] w-[26px] shrink-0 object-contain" />}
              <span className="min-w-0 flex-1 truncate text-[13px] font-bold text-white">{group.label}</span>
              <span className="en-engine-brand-toggle flex shrink-0 items-center gap-2.5">
                <span className="text-[10px] tabular-nums text-slate-400">{group.engines.length}</span>
                <Icon name="chevron-down" aria-hidden="true" className={`en-engine-brand-chevron h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
              </span>
            </button>
            <ul
              id={listId}
              hidden={!isOpen}
              className="en-engine-list-scroll h-[386px] min-h-0 shrink-0 overflow-y-auto overscroll-y-auto px-3 py-1.5"
            >
              {group.engines.map((engine) => (
                <li key={engine.href}>
                  <Link data-catalogue-link data-search={engine.label} prefetch={false} href={engine.href} className="block rounded px-1.5 py-1.5 text-[12px] leading-4 text-slate-300 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400">
                    {engine.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
