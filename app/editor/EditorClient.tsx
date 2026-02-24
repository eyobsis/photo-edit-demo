'use client';

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import type { fabric } from "fabric";
import { TemplateDefinition } from "@/app/templates/data";
import type { ProductVariation } from "@/app/products/data";
import { StickerPanel } from "@/app/components/editor/sticker-panel";
import { BatchPreviewGrid } from "@/app/components/editor/batch-preview-grid";
import { FrameSelector } from "@/app/components/editor/frame-selector";
import { stickerOptions, StickerOption } from "@/app/templates/stickers";
import { useEditorStore } from "@/store/editor-store";
import { useCartStore } from "@/store/cart-store";
import {
  clampImageToSlot,
  createWatermark,
  exportWithWatermark,
  generateStaticPreview,
  resolveAssetUrl,
  scaleImageToSlot,
} from "@/lib/canvas";

type FabricNamespace = typeof fabric;

interface EditorClientProps {
  initialTemplateId: string;
  templates: TemplateDefinition[];
  variation: ProductVariation | null;
  variationSource: string | null;
}

export const EditorClient = ({ initialTemplateId, templates, variation, variationSource }: EditorClientProps) => {
  const selectedTemplateId = useEditorStore((state) => state.selectedTemplateId);
  const setTemplate = useEditorStore((state) => state.setTemplate);
  const mode = useEditorStore((state) => state.mode);
  const setMode = useEditorStore((state) => state.setMode);
  const previews = useEditorStore((state) => state.previews);
  const setPreviews = useEditorStore((state) => state.setPreviews);
  const clearPreviews = useEditorStore((state) => state.clearPreviews);
  const isGeneratingPreview = useEditorStore((state) => state.isGeneratingPreview);
  const setGenerating = useEditorStore((state) => state.setGenerating);
  const pruneExpired = useEditorStore((state) => state.pruneExpired);
  const addItem = useCartStore((state) => state.addItem);
  const addItems = useCartStore((state) => state.addItems);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [canvasReady, setCanvasReady] = useState(false);
  const [hasPhoto, setHasPhoto] = useState(false);
  const [bundleStepIndex, setBundleStepIndex] = useState(0);
  const [activeSlotIndex, setActiveSlotIndex] = useState(0);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const canvasElementRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fabricNsRef = useRef<FabricNamespace | null>(null);
  const canvasRef = useRef<fabric.Canvas | null>(null);
  const watermarkRef = useRef<fabric.Object | null>(null);
  const clipTemplateRef = useRef<fabric.Rect | null>(null);
  const clipTemplatesRef = useRef<fabric.Rect[]>([]);
  const activePhotoRef = useRef<fabric.Image | null>(null);
  const activePhotosRef = useRef<Array<fabric.Image | null>>([]);
  const historyRef = useRef<string[]>([]);
  const redoRef = useRef<string[]>([]);
  const isRestoringRef = useRef(false);
  const minScaleRef = useRef<number>(1);

  useEffect(() => {
    if (!selectedTemplateId) {
      setTemplate(initialTemplateId);
    }
  }, [initialTemplateId, selectedTemplateId, setTemplate]);

  useEffect(() => {
    pruneExpired();
  }, [pruneExpired]);

  useEffect(() => {
    if (!variation?.templateIds.length) return;
    if (!selectedTemplateId || !variation.templateIds.includes(selectedTemplateId)) {
      setTemplate(variation.templateIds[0]);
    }
  }, [variation, selectedTemplateId, setTemplate]);

  useEffect(() => {
    if (variation?.bundleSteps?.length) {
      setBundleStepIndex(0);
    }
  }, [variation]);

  const bundleSteps = variation?.bundleSteps ?? [];
  const activeBundleStep = bundleSteps[bundleStepIndex];

  const template = useMemo(
    () => templates.find((tpl) => tpl.id === (selectedTemplateId ?? initialTemplateId)) ?? templates[0],
    [templates, selectedTemplateId, initialTemplateId],
  );

  useEffect(() => {
    if (!activeBundleStep) return;
    if (activeBundleStep.templateId !== template.id) {
      setTemplate(activeBundleStep.templateId);
      setPreviewUrl(null);
      setHasPhoto(false);
      if (mode === "batch") {
        clearPreviews();
      }
    }
  }, [activeBundleStep, template.id, setTemplate, mode, clearPreviews]);

  useEffect(() => {
    let disposed = false;

    const loadFabric = async () => {
      const fabricModule = await import("fabric");
      if (disposed || !canvasElementRef.current) return;
      const fabricNs = fabricModule.fabric;
      fabricNsRef.current = fabricNs;

      const canvas = new fabricNs.Canvas(canvasElementRef.current, {
        preserveObjectStacking: true,
        selection: true,
      });

      canvas.getElement().classList.add("editor-canvas");
      canvas.backgroundColor = "#fff";
      canvasRef.current = canvas;
      const saveHistory = () => {
        if (isRestoringRef.current) return;
        const json = JSON.stringify(canvas.toJSON(["name", "excludeFromExport"]));
        const last = historyRef.current[historyRef.current.length - 1];
        if (json !== last) {
          historyRef.current.push(json);
          redoRef.current = [];
          setCanUndo(historyRef.current.length > 1);
          setCanRedo(false);
        }
      };

      canvas.on("object:added", () => {
        watermarkRef.current?.bringToFront();
        saveHistory();
      });
      canvas.on("object:modified", saveHistory);
      canvas.on("object:removed", saveHistory);
      canvas.on("path:created", saveHistory);

      setCanvasReady(true);
    };

    loadFabric();

    return () => {
      disposed = true;
      canvasRef.current?.dispose();
      canvasRef.current = null;
    };
  }, []);

  useEffect(() => {
    const fabricNs = fabricNsRef.current;
    const canvas = canvasRef.current;
    if (!fabricNs || !canvas || !template) return;

    canvas.clear();
    canvas.backgroundColor = "#fff";
    canvas.setWidth(template.canvasSize.width);
    canvas.setHeight(template.canvasSize.height);

    activePhotoRef.current = null;
    activePhotosRef.current = [];
    minScaleRef.current = 1;
    setPreviewUrl(null);
    setHasPhoto(false);
    setActiveSlotIndex(0);

    const slots = template.slots?.length ? template.slots : [template.slot];
    clipTemplatesRef.current = slots.map(
      (slot) =>
        new fabricNs.Rect({
          left: slot.x,
          top: slot.y,
          width: slot.width,
          height: slot.height,
          absolutePositioned: true,
        }),
    );
    clipTemplateRef.current = clipTemplatesRef.current[0] ?? null;

    slots.forEach((slot) => {
      const slotGuide = new fabricNs.Rect({
        left: slot.x,
        top: slot.y,
        width: slot.width,
        height: slot.height,
        rx: 16,
        ry: 16,
        fill: "rgba(255,255,255,0.02)",
        stroke: "rgba(15,23,42,0.25)",
        strokeDashArray: [14, 10],
        selectable: false,
        evented: false,
        excludeFromExport: true,
        name: "slot-guide",
      });
      canvas.add(slotGuide);
    });

    fabricNs.Image.fromURL(
      resolveAssetUrl(template.background),
      (bg) => {
        if (!bg) return;
        bg.set({
          left: 0,
          top: 0,
          selectable: false,
          evented: false,
          name: "template-bg",
        });
        bg.scaleToWidth(template.canvasSize.width);
        bg.scaleToHeight(template.canvasSize.height);
        canvas.setBackgroundImage(bg, canvas.renderAll.bind(canvas));
      },
      { crossOrigin: "anonymous" },
    );

    watermarkRef.current = createWatermark(fabricNs, canvas);
    const initialSnapshot = JSON.stringify(canvas.toJSON(["name", "excludeFromExport"]));
    historyRef.current = [initialSnapshot];
    redoRef.current = [];
    setCanUndo(false);
    setCanRedo(false);
  }, [template, canvasReady]);

  const readFileAsDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const cloneClipRect = (clipRect: fabric.Rect) =>
    new Promise<fabric.Object>((resolve) => {
      clipRect.clone((clone: fabric.Object) => resolve(clone));
    });

  const getSlots = () => (template.slots?.length ? template.slots : [template.slot]);

  const placeImageOnCanvas = async (src: string, slotIndex = 0) => {
    const fabricNs = fabricNsRef.current;
    const canvas = canvasRef.current;
    const templateClip = clipTemplatesRef.current[slotIndex] ?? clipTemplateRef.current;
    if (!fabricNs || !canvas || !templateClip || !template) return;
    const slots = getSlots();
    const slot = slots[slotIndex] ?? template.slot;

    return new Promise<void>((resolve, reject) => {
      fabricNs.Image.fromURL(
        src,
        (img) => {
          if (!img) {
            reject(new Error("Unable to load image"));
            return;
          }

          const existingPhoto = activePhotosRef.current[slotIndex];
          if (existingPhoto) {
            canvas.remove(existingPhoto);
          }

          templateClip.clone(async (clipClone: fabric.Object) => {
            clipClone.absolutePositioned = true;

            img.set({
              clipPath: clipClone,
              selectable: true,
              cornerColor: "#0f172a",
              borderColor: "#0f172a",
              cornerStyle: "circle",
              name: `photo-layer-${slotIndex}`,
            });

            scaleImageToSlot(img, slot);
            minScaleRef.current = img.scaleX ?? 1;

            img.on("moving", () => clampImageToSlot(img, slot));
            img.on("scaling", () => {
              const minScale = minScaleRef.current;
              if ((img.scaleX ?? 1) < minScale) {
                img.scale(minScale);
              }
              clampImageToSlot(img, slot);
            });

            img.on("modified", () => clampImageToSlot(img, slot));

            canvas.add(img);
            canvas.setActiveObject(img);
            activePhotoRef.current = img;
            activePhotosRef.current[slotIndex] = img;
            watermarkRef.current?.bringToFront();
            canvas.requestRenderAll();
            setHasPhoto(true);
            resolve();
          });
        },
        { crossOrigin: "anonymous" },
      );
    });
  };

  const processBatchUploads = async (files: File[]) => {
    const fabricNs = fabricNsRef.current;
    if (!fabricNs || !template) return;
    setGenerating(true);
    try {
      const sources = await Promise.all(files.map(readFileAsDataUrl));
      const generated = await Promise.all(
        sources.map(async (src, index) => ({
          id: `${Date.now()}-${index}`,
          imageUrl: await generateStaticPreview(fabricNs, template, src),
        })),
      );
      setPreviews(generated);
    } finally {
      setGenerating(false);
    }
  };

  const handleUpload = async (fileList: FileList | null) => {
    if (!fileList?.length) return;
    const files = Array.from(fileList);
    const slots = getSlots();

    if (mode === "batch") {
      await processBatchUploads(files);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    if (slots.length > 1 && files.length > 1) {
      const sources = await Promise.all(files.slice(0, slots.length).map(readFileAsDataUrl));
      await Promise.all(sources.map((src, index) => placeImageOnCanvas(src, index)));
    } else {
      await placeImageOnCanvas(await readFileAsDataUrl(files[0]), activeSlotIndex);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleTemplateChange = (nextTemplateId: string) => {
    if (!nextTemplateId) return;
    setTemplate(nextTemplateId);
    setPreviewUrl(null);
    setHasPhoto(false);
    setActiveSlotIndex(0);
    activePhotosRef.current = [];
    activePhotoRef.current = null;
    if (mode === "batch") {
      clearPreviews();
    }
  };

  const handleZoom = (direction: "in" | "out") => {
    const image = activePhotoRef.current;
    const canvas = canvasRef.current;
    if (!image || !canvas || !template) return;
    const slots = getSlots();
    const slot = slots[activeSlotIndex] ?? template.slot;

    const factor = direction === "in" ? 1.1 : 0.9;
    const nextScale = Math.max((image.scaleX ?? 1) * factor, minScaleRef.current);
    image.scale(nextScale);
    clampImageToSlot(image, slot);
    canvas.requestRenderAll();
  };

  const handleAddText = () => {
    const fabricNs = fabricNsRef.current;
    const canvas = canvasRef.current;
    if (!fabricNs || !canvas || !template) return;

    const textbox = new fabricNs.Textbox("Double click to edit", {
      left: template.slot.x + 24,
      top: template.slot.y + template.slot.height - 120,
      width: template.slot.width - 48,
      fontSize: 28,
      fill: "#0f172a",
      fontWeight: 600,
      editable: true,
      cornerColor: "#0f172a",
    });

    canvas.add(textbox);
    canvas.setActiveObject(textbox);
    watermarkRef.current?.bringToFront();
  };

  const handleAddSticker = (sticker: StickerOption) => {
    const fabricNs = fabricNsRef.current;
    const canvas = canvasRef.current;
    if (!fabricNs || !canvas || !template) return;

    fabricNs.loadSVGFromString(sticker.svg, (objects, options) => {
      const group = fabricNs.util.groupSVGElements(objects, options);
      group.scaleToWidth(template.slot.width * 0.35);
      group.set({
        left: template.slot.x + template.slot.width / 2 - group.getScaledWidth() / 2,
        top: template.slot.y + template.slot.height / 2 - group.getScaledHeight() / 2,
        name: `sticker-${sticker.id}`,
      });
      canvas.add(group);
      canvas.setActiveObject(group);
      watermarkRef.current?.bringToFront();
    });
  };

  const handleSelectSlot = (index: number) => {
    setActiveSlotIndex(index);
    const image = activePhotosRef.current[index];
    if (image) {
      canvasRef.current?.setActiveObject(image);
      activePhotoRef.current = image;
    }
  };

  const handleRemoveSlotPhoto = (index: number) => {
    const canvas = canvasRef.current;
    const image = activePhotosRef.current[index];
    if (!canvas || !image) return;
    canvas.remove(image);
    activePhotosRef.current[index] = null;
    if (activePhotoRef.current === image) {
      activePhotoRef.current = null;
    }
    setHasPhoto(activePhotosRef.current.some((item) => item));
    canvas.requestRenderAll();
  };

  const handleSwapSlotPhotos = async (indexA: number, indexB: number) => {
    const canvas = canvasRef.current;
    if (!canvas || indexA === indexB) return;
    const slots = getSlots();
    const slotA = slots[indexA];
    const slotB = slots[indexB];
    if (!slotA || !slotB) return;
    const photoA = activePhotosRef.current[indexA];
    const photoB = activePhotosRef.current[indexB];
    if (!photoA && !photoB) return;

    const clipA = clipTemplatesRef.current[indexA];
    const clipB = clipTemplatesRef.current[indexB];

    if (photoA && clipB) {
      const clipClone = await cloneClipRect(clipB);
      clipClone.absolutePositioned = true;
      photoA.set({ clipPath: clipClone });
      scaleImageToSlot(photoA, slotB);
      clampImageToSlot(photoA, slotB);
    }

    if (photoB && clipA) {
      const clipClone = await cloneClipRect(clipA);
      clipClone.absolutePositioned = true;
      photoB.set({ clipPath: clipClone });
      scaleImageToSlot(photoB, slotA);
      clampImageToSlot(photoB, slotA);
    }

    activePhotosRef.current[indexA] = photoB ?? null;
    activePhotosRef.current[indexB] = photoA ?? null;
    canvas.requestRenderAll();
  };

  const restoreFromHistory = (snapshot: string) => {
    const canvas = canvasRef.current;
    const fabricNs = fabricNsRef.current;
    if (!canvas || !fabricNs) return;
    isRestoringRef.current = true;
    canvas.loadFromJSON(snapshot, () => {
      canvas.renderAll();
      const objects = canvas.getObjects();
      const photoLayers = objects.filter((obj) => obj.name?.startsWith("photo-layer")) as fabric.Image[];
      activePhotosRef.current = photoLayers;
      activePhotoRef.current = photoLayers[activeSlotIndex] ?? photoLayers[0] ?? null;
      setHasPhoto(photoLayers.length > 0);
      isRestoringRef.current = false;
    });
  };

  const handleUndo = () => {
    if (historyRef.current.length <= 1) return;
    const current = historyRef.current.pop();
    if (current) {
      redoRef.current.push(current);
    }
    const previous = historyRef.current[historyRef.current.length - 1];
    if (previous) {
      restoreFromHistory(previous);
    }
    setCanUndo(historyRef.current.length > 1);
    setCanRedo(redoRef.current.length > 0);
  };

  const handleRedo = () => {
    const next = redoRef.current.pop();
    if (!next) return;
    historyRef.current.push(next);
    restoreFromHistory(next);
    setCanUndo(historyRef.current.length > 1);
    setCanRedo(redoRef.current.length > 0);
  };

  const handleDeleteSelection = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const active = canvas.getActiveObject();
    if (!active) return;
    if (active.name?.startsWith("photo-layer")) return;
    if (active.name === "slot-guide" || active.name === "template-bg" || active.name === "watermark") return;
    canvas.remove(active);
    canvas.discardActiveObject();
    canvas.requestRenderAll();
  };

  const handleGeneratePreview = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = exportWithWatermark(canvas, watermarkRef.current);
    setPreviewUrl(dataUrl);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea") || target?.isContentEditable) {
        return;
      }
      if (event.key === "Delete" || event.key === "Backspace") {
        handleDeleteSelection();
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
      }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "y") {
        event.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleDeleteSelection, handleRedo, handleUndo]);

  const handleAddToCart = () => {
    const canvas = canvasRef.current;
    if (!canvas || !variation) return;
    const dataUrl = previewUrl ?? exportWithWatermark(canvas, watermarkRef.current);
    setPreviewUrl(dataUrl);
    addItem({
      productId: variationSource ?? "photo-printing",
      productName: variationSource ?? "Photo Printing",
      variationId: variation.id,
      variationName: `${variation.name} · ${variation.sizeLabel}`,
      templateId: template.id,
      previewUrl: dataUrl,
      price: variation.price,
      quantity: 1,
      isAccessory: variation.isAccessory,
    });
  };

  const handleAddAllToCart = () => {
    if (!variation || !previews.length) return;
    addItems(
      previews.map((preview) => ({
        productId: variationSource ?? "photo-printing",
        productName: variationSource ?? "Photo Printing",
        variationId: variation.id,
        variationName: `${variation.name} · ${variation.sizeLabel}`,
        templateId: template.id,
        previewUrl: preview.imageUrl,
        price: variation.price,
        quantity: 1,
        isAccessory: variation.isAccessory,
      })),
    );
  };

  const handlePrintProof = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = previewUrl ?? exportWithWatermark(canvas, watermarkRef.current);
    setPreviewUrl(dataUrl);
    const printWindow = window.open("", "_blank", "width=900,height=650");
    if (!printWindow) return;
    printWindow.document.write(
      `<html><head><title>Print Proof</title></head><body style="margin:0;display:flex;align-items:center;justify-content:center;background:#111"><img src="${dataUrl}" style="max-width:100%;height:auto" /></body></html>`,
    );
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  const toggleMode = () => {
    if (isMultiSlot) {
      return;
    }
    const next = mode === "batch" ? "single" : "batch";
    setMode(next);
    if (next === "single") {
      clearPreviews();
    }
  };

  const selectableTemplates = variation?.templateIds?.length
    ? templates.filter((tpl) => variation.templateIds.includes(tpl.id))
    : templates;

  const slots = getSlots();
  const isMultiSlot = slots.length > 1;

  const templateShots = template.shotCount ?? template.slots?.length ?? 1;
  const templateTags = template.tags ?? [];
  const templateMood = template.mood ?? "Studio pastel";
  const templateEmoji = template.accentEmoji ?? "✨";

  const templateInfo = [
    { label: "Ratio", value: template.ratio },
    { label: "Slot", value: `${Math.round(template.slot.width)}×${Math.round(template.slot.height)} px` },
    { label: "Canvas", value: `${template.canvasSize.width}×${template.canvasSize.height} px` },
    { label: "Shots", value: `${templateShots}` },
  ];

  const handleBundleStepChange = (nextIndex: number) => {
    if (!bundleSteps.length) return;
    const safeIndex = Math.min(Math.max(nextIndex, 0), bundleSteps.length - 1);
    setBundleStepIndex(safeIndex);
  };

  return (
    <section className="space-y-6">
      <header className="surface-card flex flex-col gap-4 p-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="section-label">Editor</p>
          <h1 className="section-title">Photo proof workspace</h1>
          <p className="section-subtitle">Drag, zoom, and preview without leaving the browser.</p>
          {variation && (
            <p className="mt-2 text-xs font-semibold text-slate-600">
              {variation.name} · {variation.sizeLabel} · Ratio guide: {variation.ratio}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={toggleMode}
          className={clsx(
            "btn-outline",
            mode === "batch" ? "bg-amber-500 text-white hover:bg-amber-500" : "bg-slate-100",
          )}
          disabled={isMultiSlot}
        >
          {mode === "batch" ? "Batch Mode Enabled" : "Switch to Batch Mode"}
        </button>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1.7fr_1fr]">
        <div className="surface-card space-y-6 p-6">
          {isMultiSlot && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-sm text-slate-600">
              Multi-slot templates are optimized for manual placement. Batch mode is disabled for this layout.
            </div>
          )}
          {activeBundleStep && (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-600">Gift Set Progress</p>
                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    Step {bundleStepIndex + 1} of {bundleSteps.length}: {activeBundleStep.label}
                  </p>
                  <p className="text-xs text-slate-600">
                    Required uploads: {activeBundleStep.requiredCount} · Ratio {activeBundleStep.ratio}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => handleBundleStepChange(bundleStepIndex - 1)}
                    disabled={bundleStepIndex === 0}
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => handleBundleStepChange(bundleStepIndex + 1)}
                    disabled={bundleStepIndex === bundleSteps.length - 1}
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          )}
          <div className="rounded-3xl border border-slate-100 bg-white/80 p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">Template</p>
                <select
                  value={template.id}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 focus:border-slate-900 focus:outline-none"
                  onChange={(event) => handleTemplateChange(event.target.value)}
                >
                  {selectableTemplates.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.name} · {tpl.ratio}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-semibold text-slate-600">
                {templateInfo.map((info) => (
                  <span key={info.label} className="rounded-full bg-slate-100 px-3 py-1">
                    {info.label}: {info.value}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {isMultiSlot && (
            <div className="rounded-2xl border border-slate-200 bg-white/80 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Slot Manager</p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {slots.map((slot, index) => (
                  <button
                    key={`${slot.x}-${slot.y}`}
                    type="button"
                    onClick={() => handleSelectSlot(index)}
                    className={clsx(
                      "rounded-2xl border px-3 py-2 text-left text-xs font-semibold",
                      activeSlotIndex === index
                        ? "border-amber-400 bg-amber-50 text-amber-700"
                        : "border-slate-200 bg-white text-slate-600",
                    )}
                  >
                    Slot {index + 1}
                    <span className="mt-1 block text-[11px] text-slate-500">
                      {activePhotosRef.current[index] ? "Photo loaded" : "Empty"}
                    </span>
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className="btn-outline" onClick={() => handleRemoveSlotPhoto(activeSlotIndex)}>
                  Remove Slot Photo
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => handleSwapSlotPhotos(activeSlotIndex, Math.max(activeSlotIndex - 1, 0))}
                  disabled={activeSlotIndex === 0}
                >
                  Swap with Previous
                </button>
              </div>
            </div>
          )}

          <div className="rounded-[32px] border border-white/60 bg-gradient-to-br from-rose-50/90 via-white to-sky-50/80 p-5 shadow-[0_35px_80px_rgba(15,23,42,0.08)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="text-3xl" aria-hidden>
                  {templateEmoji}
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Active Frame</p>
                  <p className="text-lg font-semibold text-slate-900">{template.name}</p>
                  <p className="text-xs text-slate-600">{templateMood}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
                <span className="badge-chip">{mode === "batch" ? "Batch preview" : "Single canvas"}</span>
                <span className="badge-chip">{slots.length > 1 ? `${slots.length} slots` : "Single slot"}</span>
                <span className="badge-chip">{hasPhoto ? "Photo ready" : "Awaiting upload"}</span>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
              {templateTags.slice(0, 4).map((tag) => (
                <span key={`${template.id}-${tag}`} className="rounded-full bg-white/70 px-3 py-1 font-semibold text-slate-500">
                  {tag}
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-600">Upload from your gallery, then use the controls below to fine-tune.</p>
            <div className="mt-4 rounded-[28px] border border-white/70 bg-white/90 p-4">
              <canvas ref={canvasElementRef} width={template.canvasSize.width} height={template.canvasSize.height} />
            </div>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white/80 p-5 shadow-[0_25px_60px_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-900">Canvas Controls</p>
                <p className="text-xs text-slate-500">Fine-tune scale, swap slots, and add overlays.</p>
              </div>
              <span className="badge-chip">{hasPhoto ? "Live edit" : "No image yet"}</span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <button type="button" className="btn-primary w-full" onClick={() => fileInputRef.current?.click()}>
                Upload from Gallery
              </button>
              <button type="button" className="btn-outline w-full" onClick={() => handleZoom("in")}>
                Zoom In
              </button>
              <button type="button" className="btn-outline w-full" onClick={() => handleZoom("out")}>
                Zoom Out
              </button>
              <button type="button" className="btn-outline w-full" onClick={handleAddText}>
                Add Text
              </button>
              <button type="button" className="btn-outline w-full" onClick={handleDeleteSelection}>
                Delete Selection
              </button>
              <button type="button" className="btn-outline w-full" onClick={handleUndo} disabled={!canUndo}>
                Undo
              </button>
              <button type="button" className="btn-outline w-full" onClick={handleRedo} disabled={!canRedo}>
                Redo
              </button>
              <button type="button" className="btn-outline w-full" onClick={handlePrintProof} disabled={!hasPhoto}>
                Print Proof (Watermarked)
              </button>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-100 bg-white/80 p-5 shadow-[0_25px_60px_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-800">Export preview</p>
                <p className="text-xs text-slate-500">Shared proof keeps watermark visible.</p>
              </div>
              <button
                type="button"
                className="btn-primary"
                onClick={handleGeneratePreview}
                disabled={!hasPhoto}
              >
                Generate Preview
              </button>
            </div>
            {previewUrl ? (
              <div className="relative mt-4 h-64 w-full overflow-hidden rounded-2xl border border-slate-100">
                <Image src={previewUrl} alt="Preview output" fill sizes="(max-width: 768px) 100vw, 480px" className="object-cover" />
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Your preview will appear here after exporting.</p>
            )}
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                className="btn-primary"
                onClick={handleAddToCart}
                disabled={!hasPhoto || !variation}
              >
                Add to Cart
              </button>
              <p className="text-xs text-slate-500">Guest prints always include a visible PREVIEW watermark.</p>
            </div>
          </div>
        </div>
        <div className="space-y-6 lg:sticky lg:top-28">
          <div className="rounded-3xl border border-slate-200 bg-white/85 p-5 shadow-[0_25px_55px_rgba(15,23,42,0.05)]">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Layout memo</p>
            <p className="mt-2 text-sm font-semibold text-slate-900">{template.name} moodboard</p>
            <p className="text-xs text-slate-500">{templateMood} · {templateShots} shots</p>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs font-semibold text-slate-600">
              <div className="rounded-2xl bg-slate-50 px-3 py-2">
                <p className="text-[11px] uppercase tracking-wide text-slate-400">Ratio</p>
                <p className="text-sm text-slate-900">{template.ratio}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 px-3 py-2">
                <p className="text-[11px] uppercase tracking-wide text-slate-400">Canvas</p>
                <p className="text-sm text-slate-900">{template.canvasSize.width}×{template.canvasSize.height}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 px-3 py-2">
                <p className="text-[11px] uppercase tracking-wide text-slate-400">Slots</p>
                <p className="text-sm text-slate-900">{slots.length}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
              {templateTags.slice(0, 5).map((tag) => (
                <span key={`sidebar-${template.id}-${tag}`} className="rounded-full bg-slate-100 px-3 py-1 font-semibold text-slate-500">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <FrameSelector frames={selectableTemplates} activeId={template.id} onSelect={handleTemplateChange} />
          <StickerPanel stickers={stickerOptions} onAddSticker={handleAddSticker} />
          {mode === "batch" && (
            <BatchPreviewGrid
              previews={previews}
              isGenerating={isGeneratingPreview}
              onClear={clearPreviews}
              onAddAll={handleAddAllToCart}
            />
          )}
          <div className="rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 via-white to-rose-50/60 p-5 text-sm text-slate-600 shadow-[0_25px_55px_rgba(15,23,42,0.05)]">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-500">Session Safeguards</p>
            <p className="mt-2 text-sm font-semibold text-slate-900">Mobile-friendly, resilient editing</p>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">
              <li>Buttons stay large for touch and keyboard users.</li>
              <li>The canvas scales down automatically on phones with pinch zoom.</li>
              <li>Edits persist locally for 2 hours, so you can close the tab and return.</li>
            </ul>
          </div>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple={mode === "batch"}
        className="hidden"
        onChange={(event) => handleUpload(event.target.files)}
      />
    </section>
  );
};