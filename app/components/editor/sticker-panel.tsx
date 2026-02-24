'use client';

import Image from "next/image";
import { StickerOption } from "@/app/templates/stickers";

interface StickerPanelProps {
  stickers: StickerOption[];
  onAddSticker: (sticker: StickerOption) => void;
}

export const StickerPanel = ({ stickers, onAddSticker }: StickerPanelProps) => {
  return (
    <div className="surface-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-800">Sticker Gallery</p>
          <p className="text-xs text-slate-500">Tap a sticker to drop it onto the canvas.</p>
        </div>
        <span className="badge-chip">{stickers.length} stickers</span>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {stickers.map((sticker) => {
          const previewSrc = `data:image/svg+xml;utf8,${encodeURIComponent(sticker.svg)}`;
          return (
            <button
              key={sticker.id}
              type="button"
              onClick={() => onAddSticker(sticker)}
              className="group flex flex-col items-center gap-3 rounded-3xl border border-[var(--border-soft)] bg-white/80 p-4 text-xs font-semibold text-slate-700 shadow-[0_12px_30px_rgba(232,120,157,0.12)] transition hover:-translate-y-0.5 hover:border-[var(--accent)] hover:bg-white"
            >
              <div className="relative h-20 w-20 overflow-hidden rounded-2xl bg-white/80 shadow-sm">
                <Image
                  src={previewSrc}
                  alt={sticker.label}
                  fill
                  className="object-contain p-3"
                  unoptimized
                />
              </div>
              <span className="text-[11px] text-slate-500">{sticker.label}</span>
              <span className="rounded-full bg-rose-100 px-3 py-1 text-[10px] font-semibold text-rose-600 opacity-0 transition group-hover:opacity-100">
                Add to canvas
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
