'use client';

import type { TemplateDefinition } from "@/app/templates/data";
import type { fabric } from "fabric";

export const resolveAssetUrl = (path: string) => {
  if (!path) return path;
  if (path.startsWith("http")) return path;
  if (path.startsWith("data:")) return path;
  if (path.startsWith("blob:")) return path;
  if (typeof window === "undefined") return path;
  return `${window.location.origin}${path}`;
};

export const clampImageToSlot = (
  image: fabric.Image,
  slot: TemplateDefinition["slot"],
) => {
  const scaledWidth = image.getScaledWidth();
  const scaledHeight = image.getScaledHeight();
  const minLeft = slot.x + slot.width - scaledWidth;
  const maxLeft = slot.x;
  const minTop = slot.y + slot.height - scaledHeight;
  const maxTop = slot.y;

  image.left = Math.min(Math.max(image.left ?? 0, minLeft), maxLeft);
  image.top = Math.min(Math.max(image.top ?? 0, minTop), maxTop);
};

export const scaleImageToSlot = (
  image: fabric.Image,
  slot: TemplateDefinition["slot"],
) => {
  const scale = Math.max(slot.width / image.getScaledWidth(), slot.height / image.getScaledHeight());
  image.scale(image.scaleX ? image.scaleX * scale : scale);
  const centeredLeft = slot.x + slot.width / 2 - image.getScaledWidth() / 2;
  const centeredTop = slot.y + slot.height / 2 - image.getScaledHeight() / 2;
  image.set({ left: centeredLeft, top: centeredTop });
  clampImageToSlot(image, slot);
};

export const createWatermark = (
  fabricNs: typeof fabric,
  canvas: fabric.Canvas | fabric.StaticCanvas,
) => {
  const watermark = new fabricNs.Textbox('PREVIEW', {
    left: canvas.getWidth() / 2,
    top: canvas.getHeight() / 2,
    fontSize: Math.max(32, canvas.getWidth() * 0.08),
    fill: 'rgba(0,0,0,0.12)',
    fontWeight: 700,
    textAlign: 'center',
    originX: 'center',
    originY: 'center',
    selectable: false,
    evented: false,
    excludeFromExport: true,
    angle: -20,
    name: 'watermark',
  });
  canvas.add(watermark);
  watermark.bringToFront();
  return watermark;
};

export const exportWithWatermark = (
  canvas: fabric.Canvas,
  watermark: fabric.Object | null,
) => {
  if (!watermark) return canvas.toDataURL({ format: 'png', multiplier: 2 });
  watermark.set('excludeFromExport', false);
  canvas.requestRenderAll();
  const dataUrl = canvas.toDataURL({ format: 'png', multiplier: 2 });
  watermark.set('excludeFromExport', true);
  canvas.requestRenderAll();
  return dataUrl;
};

export const generateStaticPreview = async (
  fabricNs: typeof fabric,
  template: TemplateDefinition,
  imageSrc: string,
) => {
  const canvas = new fabricNs.StaticCanvas(null, {
    width: template.canvasSize.width,
    height: template.canvasSize.height,
  });

  const loadImage = (src: string) =>
    new Promise<fabric.Image>((resolve, reject) => {
      fabricNs.Image.fromURL(
        src,
        (img) => {
          if (!img) {
            reject(new Error('Unable to load image'));
            return;
          }
          resolve(img);
        },
        { crossOrigin: 'anonymous' },
      );
    });

  const background = await loadImage(resolveAssetUrl(template.background));
  background.set({ left: 0, top: 0, selectable: false, evented: false });
  background.scaleToWidth(template.canvasSize.width);
  background.scaleToHeight(template.canvasSize.height);
  canvas.setBackgroundImage(background, canvas.renderAll.bind(canvas));

  const primarySlot = template.slots?.[0] ?? template.slot;
  const clipRect = new fabricNs.Rect({
    left: primarySlot.x,
    top: primarySlot.y,
    width: primarySlot.width,
    height: primarySlot.height,
    absolutePositioned: true,
  });

  const photo = await loadImage(imageSrc);
  photo.set({
    clipPath: clipRect,
    left: primarySlot.x,
    top: primarySlot.y,
  });
  scaleImageToSlot(photo, primarySlot);
  canvas.add(photo);

  const watermark = createWatermark(fabricNs, canvas);
  watermark.set({ fill: 'rgba(0,0,0,0.18)' });
  watermark.set('excludeFromExport', false);

  canvas.renderAll();
  const preview = canvas.toDataURL({ format: 'png', multiplier: 1.5 });
  canvas.dispose();
  return preview;
};
