import { Suspense } from "react";
import { getTemplateById, templates } from "@/app/templates/data";
import { getVariationById } from "@/app/products/data";
import { EditorClient } from "./EditorClient";

type EditorPageProps = {
  searchParams: Promise<{ template?: string; variation?: string }>;
};

export default async function EditorPage({ searchParams }: EditorPageProps) {
  const resolvedSearchParams = await searchParams;
  const variationEntry = getVariationById(resolvedSearchParams.variation);
  const fallbackTemplateId = variationEntry?.variation.templateIds[0];
  const template = getTemplateById(resolvedSearchParams.template ?? fallbackTemplateId);

  return (
    <main className="page-gradient min-h-screen px-4 pb-16 pt-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <Suspense fallback={<p className="text-sm text-slate-500">Loading editor…</p>}>
          <EditorClient
            initialTemplateId={template.id}
            templates={templates}
            variation={variationEntry?.variation ?? null}
            variationSource={variationEntry?.product.name ?? null}
          />
        </Suspense>
      </div>
    </main>
  );
}
