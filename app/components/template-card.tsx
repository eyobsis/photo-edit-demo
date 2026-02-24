'use client';

import Image from "next/image";
import { TemplateDefinition } from "@/app/templates/data";
import clsx from "clsx";

type Props = {
  template: TemplateDefinition;
  onSelect: () => void;
  isActive?: boolean;
};

export const TemplateCard = ({ template, onSelect, isActive }: Props) => {
  return (
    <article
      className={clsx(
        "surface-card flex flex-col p-5 ring-1 ring-black/5",
        isActive ? "border-slate-900/30 shadow-lg" : "border-transparent",
      )}
    >
      <div className="relative w-full overflow-hidden rounded-2xl bg-slate-100" style={{ aspectRatio: template.canvasSize.width / template.canvasSize.height }}>
        <Image
          fill
          priority={template.id === "sunset-classic"}
          sizes="(max-width: 768px) 90vw, 300px"
          alt={`${template.name} preview`}
          src={template.thumbnail}
          className="object-cover"
        />
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">{template.ratio} ratio</p>
          <h3 className="text-lg font-semibold text-slate-900">{template.name}</h3>
          <p className="mt-1 text-sm text-slate-600">{template.description}</p>
        </div>
        <span className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700">
          {template.ratio}
        </span>
      </div>
      <button
        type="button"
        onClick={onSelect}
        className="btn-primary mt-4 w-full"
      >
        Select
      </button>
    </article>
  );
};
