"use client";

import clsx from "clsx";
import Image from "next/image";
import { TemplateDefinition } from "@/app/templates/data";

interface FrameSelectorProps {
  frames: TemplateDefinition[];
  activeId: string;
  onSelect: (templateId: string) => void;
}

export const FrameSelector = ({ frames, activeId, onSelect }: FrameSelectorProps) => {
  if (!frames.length) {
    return null;
  }

  return (
    <div className="surface-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Frame Selector</p>
          <p className="text-sm font-semibold text-slate-900">Tap a frame to swap instantly</p>
        </div>
        <span className="badge-chip">{frames.length} styles</span>
      </div>
      <div className="mt-4 flex gap-3 overflow-x-auto pb-3">
        {frames.map((frame) => (
          <button
            key={frame.id}
            type="button"
            onClick={() => onSelect(frame.id)}
            className={clsx(
              "group relative flex min-w-[230px] flex-col gap-3 rounded-3xl border bg-white/80 p-4 text-left transition",
              "shadow-[0_20px_45px_rgba(15,23,42,0.08)] hover:-translate-y-0.5 hover:shadow-[0_35px_70px_rgba(15,23,42,0.12)]",
              activeId === frame.id
                ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/30"
                : "border-[var(--border-soft)]",
            )}
          >
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-rose-600">
                {frame.accentEmoji ?? "✨"} Frame
              </span>
              <span className="text-[11px] uppercase tracking-wide text-slate-400">{frame.mood ?? "Studio"}</span>
            </div>
            <div className="relative h-32 w-full overflow-hidden rounded-2xl border border-white/60 bg-white">
              <Image
                src={frame.thumbnail}
                alt={frame.name}
                fill
                sizes="(max-width: 768px) 60vw, 220px"
                className="object-cover"
                priority={false}
                unoptimized
              />
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-600">
                {frame.ratio}
              </span>
              {activeId === frame.id && (
                <span className="absolute right-3 top-3 rounded-full bg-[var(--accent)] px-3 py-1 text-[10px] font-semibold text-white">
                  Active
                </span>
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">{frame.name}</p>
              <p className="text-xs text-slate-500">{frame.description}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {(frame.tags ?? []).slice(0, 3).map((tag) => (
                  <span
                    key={`${frame.id}-${tag}`}
                    className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
