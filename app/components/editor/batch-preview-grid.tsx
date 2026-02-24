'use client';

import Image from "next/image";
import { PreviewItem } from "@/store/editor-store";

interface BatchPreviewGridProps {
  previews: PreviewItem[];
  isGenerating: boolean;
  onClear: () => void;
  onAddAll: () => void;
}

export const BatchPreviewGrid = ({ previews, isGenerating, onClear, onAddAll }: BatchPreviewGridProps) => {
  if (!previews.length && !isGenerating) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50/80 p-6 text-center text-sm text-slate-500">
        Batch previews will land here as soon as you upload multiple images.
      </div>
    );
  }

  return (
    <div className="surface-card space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-800">Batch previews</p>
          <p className="text-xs text-slate-500">Applied with the selected template and watermark.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClear}
            className="btn-outline disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!previews.length}
          >
            Clear
          </button>
          <button
            type="button"
            className="btn-primary disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!previews.length || isGenerating}
            onClick={onAddAll}
          >
            Add All to Cart
          </button>
        </div>
      </div>
      {isGenerating && (
        <p className="text-sm text-slate-500">Generating previews…</p>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {previews.map((preview) => (
          <div key={preview.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-2">
            <div className="relative h-48 w-full overflow-hidden rounded-2xl">
              <Image
                src={preview.imageUrl}
                alt="Batch preview"
                fill
                sizes="(max-width: 1024px) 50vw, 200px"
                className="object-cover"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
