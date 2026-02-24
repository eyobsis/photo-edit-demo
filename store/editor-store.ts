import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type PreviewItem = {
  id: string;
  imageUrl: string;
};

type EditorMode = "single" | "batch";

interface EditorStoreState {
  selectedTemplateId: string | null;
  mode: EditorMode;
  isGeneratingPreview: boolean;
  previews: PreviewItem[];
  lastUpdated: number | null;
  setTemplate: (id: string) => void;
  setMode: (mode: EditorMode) => void;
  setGenerating: (value: boolean) => void;
  setPreviews: (items: PreviewItem[]) => void;
  clearPreviews: () => void;
  pruneExpired: () => void;
}

const EDITOR_TTL_MS = 2 * 60 * 60 * 1000;

export const useEditorStore = create<EditorStoreState>()(
  persist(
    (set, get) => ({
      selectedTemplateId: null,
      mode: "single",
      isGeneratingPreview: false,
      previews: [],
      lastUpdated: null,
      setTemplate: (selectedTemplateId) => set({ selectedTemplateId, lastUpdated: Date.now() }),
      setMode: (mode) => set({ mode, lastUpdated: Date.now() }),
      setGenerating: (isGeneratingPreview) => set({ isGeneratingPreview, lastUpdated: Date.now() }),
      setPreviews: (previews) => set({ previews, lastUpdated: Date.now() }),
      clearPreviews: () => set({ previews: [], lastUpdated: Date.now() }),
      pruneExpired: () => {
        const { lastUpdated } = get();
        if (!lastUpdated) return;
        if (Date.now() - lastUpdated > EDITOR_TTL_MS) {
          set({ previews: [], selectedTemplateId: null, mode: "single", lastUpdated: Date.now() });
        }
      },
    }),
    {
      name: "photo-editor-session",
      storage: createJSONStorage(() => localStorage),
      onRehydrateStorage: () => (state) => {
        if (!state?.lastUpdated) return;
        if (Date.now() - state.lastUpdated > EDITOR_TTL_MS) {
          state.clearPreviews();
        }
      },
    },
  ),
);
