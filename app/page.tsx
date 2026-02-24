"use client";

import Image from "next/image";
import clsx from "clsx";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { productCategories, ProductVariation } from "@/app/products/data";
import { photoBoothLayouts } from "@/app/templates/data";
import { useCartStore } from "@/store/cart-store";

const flowSteps = [
  { label: "Section 1", title: "Product Listing", href: "#listing", icon: "📋", description: "Interactive catalog" },
  { label: "Section 2", title: "Product Detail", href: "#listing", icon: "🔍", description: "Modal proof" },
  { label: "Section 3", title: "Editor", href: "/editor", icon: "🎛️", description: "Fabric workspace" },
  { label: "Section 4", title: "Cart", href: "/cart", icon: "🧺", description: "Line-item review" },
  { label: "Section 5", title: "Checkout", href: "/checkout", icon: "💳", description: "Guest-friendly" },
  { label: "Section 6", title: "Confirmation", href: "/confirmation", icon: "🎉", description: "Delivery recap" },
];

const boothCategoryCopy: Record<string, { label: string; emoji: string }> = {
  classic: { label: "Classic Strips", emoji: "🎞️" },
  festival: { label: "Fest & Campus", emoji: "🎡" },
  brand: { label: "Brand Walls", emoji: "🪩" },
  romantic: { label: "Couples", emoji: "💞" },
  vip: { label: "After Dark", emoji: "🌃" },
  studio: { label: "Studio Pastels", emoji: "🌅" },
};

const uniqueCategories = Array.from(new Set(photoBoothLayouts.map((layout) => layout.boothCategory)));

const boothFilters = [
  { id: "all", label: "All Layouts", emoji: "✨" },
  ...uniqueCategories.map((category) => ({
    id: category,
    label: boothCategoryCopy[category]?.label ?? category,
    emoji: boothCategoryCopy[category]?.emoji ?? "🖼️",
  })),
];

const heroLayouts = photoBoothLayouts.slice(0, 3);

const heroStats = [
  { label: "Layouts Ready", value: `${photoBoothLayouts.length}+`, helper: "bookable frames" },
  { label: "Avg Session", value: "2m 14s", helper: "upload → checkout" },
  { label: "Cities Online", value: "12", helper: "live demo pods" },
];

const faqEntries = [
  { question: "Is this live or mock?", answer: "This is a full-stack mock with Fabric.js editor, Zustand state, and demo checkout." },
  { question: "How long are sessions saved?", answer: "We persist edits locally for 2 hours, even if the tab closes." },
  { question: "Can guests self-serve?", answer: "Yes. The kiosk-safe editor keeps controls chunky for touch screens." },
];

const policyHighlights = [
  "GDPR-friendly session cleanup",
  "Watermarked previews for guests",
  "No upload stored on server",
];

const contactChips = [
  { label: "Support", value: "support@photobooth.studio" },
  { label: "Studio line", value: "+1 (213) 555-0194" },
  { label: "Live chat", value: "Weekdays 9a–9p" },
];

export default function Home() {
  const router = useRouter();
  const addItem = useCartStore((state) => state.addItem);
  const [openCategories, setOpenCategories] = useState<string[]>([productCategories[0]?.id ?? ""]);
  const [activeVariation, setActiveVariation] = useState<ProductVariation | null>(null);
  const [activeProductName, setActiveProductName] = useState<string>("");
  const [selectedBoothFilter, setSelectedBoothFilter] = useState<string>(boothFilters[0]?.id ?? "all");

  const totalVariations = useMemo(
    () => productCategories.reduce((sum, category) => sum + category.products.reduce((acc, p) => acc + p.variations.length, 0), 0),
    [],
  );

  const filteredLayouts = useMemo(() => {
    if (selectedBoothFilter === "all") {
      return photoBoothLayouts;
    }
    return photoBoothLayouts.filter((layout) => layout.boothCategory === selectedBoothFilter);
  }, [selectedBoothFilter]);

  const toggleCategory = (id: string) => {
    setOpenCategories((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectVariation = (variation: ProductVariation, productName: string) => {
    setActiveVariation(variation);
    setActiveProductName(productName);
  };

  const handleProceed = () => {
    if (!activeVariation) return;
    if (activeVariation.isAccessory) {
      addItem({
        productId: activeProductName,
        productName: activeProductName,
        variationId: activeVariation.id,
        variationName: `${activeVariation.name} · ${activeVariation.sizeLabel}`,
        templateId: null,
        previewUrl: null,
        price: activeVariation.price,
        quantity: 1,
        isAccessory: true,
      });
      router.push("/cart");
      return;
    }
    router.push(`/editor?variation=${activeVariation.id}`);
  };

  const handleLoadLayout = (templateId: string) => {
    router.push(`/editor?template=${templateId}`);
  };

  const handleFlowNavigate = (href: string) => {
    if (href.startsWith("#")) {
      const anchor = document.querySelector(href);
      anchor?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    router.push(href);
  };

  return (
    <main className="page-gradient min-h-screen px-4 pb-20 pt-6 text-slate-900">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12">
        <section className="grid gap-8 rounded-[40px] border border-[var(--border-soft)] bg-white/70 p-8 shadow-[0_30px_90px_rgba(232,120,157,0.18)] lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <p className="section-label">Photobooth inspiration deck</p>
            <h1 className="text-4xl font-semibold leading-tight text-slate-900 md:text-5xl">
              Free online photobooth — anytime, anywhere.
            </h1>
            <p className="text-lg text-slate-600">
              Inspired by the pastel screenshots you shared, this demo mimics the entire SaaS experience: layout chooser,
              editor, and kiosk-safe checkout. Every element is touch-friendly and watermarked for preview safety.
            </p>
            <div className="flex flex-wrap gap-3">
              <button type="button" className="btn-primary" onClick={() => router.push("/editor")}>Launch Editor</button>
              <button type="button" className="btn-outline" onClick={() => handleFlowNavigate("#layouts")}>Explore Layouts</button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {heroStats.map((stat) => (
                <div key={stat.label} className="rounded-3xl border border-slate-100 bg-white/90 p-4 text-center">
                  <p className="text-2xl font-semibold text-slate-900">{stat.value}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.3em] text-slate-400">{stat.label}</p>
                  <p className="mt-1 text-xs text-slate-500">{stat.helper}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative rounded-[32px] border border-white/40 bg-gradient-to-br from-rose-50 via-white to-sky-50 p-6">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-rose-200/50 blur-3xl" aria-hidden />
            <div className="absolute -bottom-6 -left-6 h-24 w-24 rounded-full bg-sky-200/60 blur-3xl" aria-hidden />
            <div className="relative grid gap-4">
              {heroLayouts.map((layout) => (
                <div key={layout.id} className="rounded-3xl border border-white/50 bg-white/80 p-4 shadow-[0_20px_60px_rgba(15,23,42,0.12)]">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-rose-500">
                      {layout.accentEmoji} {layout.boothCategory}
                    </span>
                    <span className="text-[11px] uppercase tracking-wider text-slate-400">{layout.mood ?? "Studio"}</span>
                  </div>
                  <div className="mt-3 rounded-2xl border border-white/60 bg-white/80">
                    <div className="relative h-40 w-full overflow-hidden rounded-2xl">
                      <Image src={layout.thumbnail} alt={layout.name} fill className="object-cover" unoptimized />
                    </div>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-900">{layout.name}</p>
                  <p className="text-xs text-slate-500">{layout.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="layouts" className="space-y-5">
          <div className="flex flex-col gap-2">
            <p className="section-label">Choose your photo layout</p>
            <h2 className="section-title">Photo booth layouts inspired by your screenshots</h2>
            <p className="section-subtitle">Tap a vibe to filter, then load instantly inside the Fabric editor.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {boothFilters.map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setSelectedBoothFilter(filter.id)}
                className={clsx(
                  "rounded-full border px-4 py-2 text-sm font-semibold transition",
                  selectedBoothFilter === filter.id
                    ? "border-[var(--accent)] bg-white text-slate-900 shadow-sm"
                    : "border-[var(--border-soft)] text-slate-600 hover:text-slate-900",
                )}
              >
                <span className="mr-2">{filter.emoji}</span>
                {filter.label}
              </button>
            ))}
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filteredLayouts.map((layout) => (
              <div
                key={layout.id}
                className="relative flex flex-col gap-3 rounded-[32px] border border-white/70 bg-white/80 p-5 shadow-[0_35px_80px_rgba(15,23,42,0.08)]"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-slate-700">
                    {layout.accentEmoji} {layout.boothCategory}
                  </span>
                  <span>{layout.shotCount} shots · {layout.ratio}</span>
                </div>
                <div className="relative h-52 w-full overflow-hidden rounded-3xl border border-white/70 bg-white">
                  <Image src={layout.thumbnail} alt={layout.name} fill className="object-cover" unoptimized />
                  <button
                    type="button"
                    onClick={() => handleLoadLayout(layout.id)}
                    className="absolute bottom-3 right-3 rounded-full bg-slate-900/80 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur"
                  >
                    Load in editor
                  </button>
                </div>
                <p className="text-base font-semibold text-slate-900">{layout.name}</p>
                <p className="text-sm text-slate-500">{layout.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <p className="section-label">End-to-end SaaS demo</p>
          <div className="grid gap-4 md:grid-cols-3">
            {flowSteps.map((step) => (
              <button
                key={step.label}
                type="button"
                onClick={() => handleFlowNavigate(step.href)}
                className="surface-muted flex flex-col gap-2 p-4 text-left"
              >
                <p className="text-xs uppercase tracking-[0.3em] text-amber-500">{step.label}</p>
                <p className="text-lg font-semibold text-slate-900">{step.icon} {step.title}</p>
                <p className="text-sm text-slate-500">{step.description}</p>
              </button>
            ))}
          </div>
        </section>

        <section id="listing" className="space-y-6">
          <div className="flex flex-col gap-2">
            <p className="section-label">Section 1 & 2</p>
            <h2 className="section-title">Product listing + detail modal</h2>
            <p className="section-subtitle">Inspired by the screenshot feed: expanding cards, glowing chips, and boutique pricing.</p>
          </div>
          <div className="space-y-4">
            {productCategories.map((category) => {
              const isOpen = openCategories.includes(category.id);
              return (
                <div key={category.id} className="surface-card p-6">
                  <button
                    type="button"
                    onClick={() => toggleCategory(category.id)}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <div>
                      <p className="text-lg font-semibold text-slate-900">{category.name}</p>
                      <p className="text-sm text-slate-500">{category.description}</p>
                    </div>
                    <span className="badge-chip">{isOpen ? "Collapse" : "Expand"}</span>
                  </button>
                  {isOpen && (
                    <div className="mt-4 space-y-4">
                      {category.products.map((product) => (
                        <div key={product.id} className="rounded-3xl border border-[var(--border-soft)] bg-white/80 p-4">
                          <div className="flex flex-col gap-1">
                            <p className="text-sm font-semibold text-slate-900">{product.name}</p>
                            <p className="text-xs text-slate-500">{product.description}</p>
                          </div>
                          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {product.variations.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => handleSelectVariation(item, product.name)}
                                className="rounded-3xl border border-white/70 bg-gradient-to-br from-white via-white to-rose-50/70 p-4 text-left shadow-[0_15px_45px_rgba(15,23,42,0.05)] transition hover:-translate-y-0.5 hover:shadow-[0_25px_65px_rgba(15,23,42,0.08)]"
                              >
                                <p className="text-sm font-semibold text-slate-900">{item.name}</p>
                                <p className="text-xs text-slate-500">{item.sizeLabel} · Ratio {item.ratio}</p>
                                <p className="mt-2 text-sm font-semibold text-amber-600">${item.price.toFixed(2)}</p>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="surface-card space-y-4 p-6">
            <p className="section-label">About & FAQ</p>
            <h3 className="text-2xl font-semibold text-slate-900">Photobooth, inspired by your references</h3>
            <p className="text-sm text-slate-500">
              The homepage mirrors the "Photobooth About & FAQ" screenshot: warm blobs, pill buttons, and confident type scale.
            </p>
            <div className="mt-4 space-y-4">
              {faqEntries.map((item) => (
                <div key={item.question} className="rounded-3xl border border-white/70 bg-white/80 p-4">
                  <p className="text-sm font-semibold text-slate-900">{item.question}</p>
                  <p className="text-xs text-slate-500">{item.answer}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-6">
            <div className="surface-card space-y-3 p-6">
              <p className="section-label">Privacy policy</p>
              <h3 className="text-xl font-semibold text-slate-900">Proof-first, privacy-forward</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600">
                {policyHighlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div className="surface-card space-y-3 p-6">
              <p className="section-label">Contact us</p>
              <h3 className="text-xl font-semibold text-slate-900">Concierge support</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {contactChips.map((chip) => (
                  <span
                    key={chip.label}
                    className="rounded-full border border-[var(--border-soft)] bg-white/80 px-4 py-2 text-xs font-semibold text-slate-600"
                  >
                    {chip.label}: {chip.value}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {activeVariation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-xl rounded-3xl border border-white/30 bg-white/95 p-6 shadow-2xl backdrop-blur">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="section-label">Section 2</p>
                <h3 className="text-xl font-semibold text-slate-900">{activeProductName}</h3>
              </div>
              <button type="button" onClick={() => setActiveVariation(null)} className="btn-outline">
                Close
              </button>
            </div>
            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
              <p className="text-sm font-semibold text-slate-900">{activeVariation.name}</p>
              <p className="text-xs text-slate-500">{activeVariation.sizeLabel} · Ratio {activeVariation.ratio}</p>
              <p className="mt-3 text-sm text-slate-600">{activeVariation.description}</p>
              <p className="mt-4 text-lg font-semibold text-amber-600">${activeVariation.price.toFixed(2)}</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <button type="button" onClick={handleProceed} className="btn-primary">
                {activeVariation.isAccessory ? "Add accessory" : "Customize in editor"}
              </button>
              <p className="text-xs text-slate-500">
                {activeVariation.isAccessory
                  ? "Ships without launching the editor."
                  : "Opens the editor with the selected template preloaded."}
              </p>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
