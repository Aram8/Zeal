"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useLocale, useTranslations } from "next-intl";
import { ChevronLeft, ChevronRight, Download, ExternalLink } from "lucide-react";
import { tText, type CmsCatalog } from "@/lib/types/cms";

const PDFViewerClient = dynamic(() => import("./PDFViewerClient"), {
  ssr: false,
});

export default function CatalogBrowser({
  catalogs,
}: {
  catalogs: CmsCatalog[];
}) {
  const locale = useLocale();
  const t = useTranslations("Catalogs");
  const tCommon = useTranslations("Common");

  const [activeId, setActiveId] = useState<string>(catalogs[0]?.id ?? "");
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);

  const active = catalogs.find((c) => c.id === activeId) ?? catalogs[0];
  if (!active) return null;

  const selectCatalog = (id: string) => {
    setActiveId(id);
    setPageNumber(1);
    setNumPages(0);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-4 flex flex-col gap-3">
        {catalogs.map((cat) => {
          const isSelected = cat.id === active.id;
          return (
            <div
              key={cat.id}
              className={`border p-6 transition-colors ${
                isSelected
                  ? "bg-[#0a0a0a] text-white border-[#0a0a0a]"
                  : "bg-white text-black border-black/15 hover:border-black"
              }`}
            >
              <button
                type="button"
                onClick={() => selectCatalog(cat.id)}
                className="w-full text-left cursor-pointer"
              >
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-widest opacity-60 mb-2">
                  <span>{cat.brand_slug.toUpperCase()}</span>
                  <span>{cat.year}</span>
                </div>
                <h3 className="text-lg font-bold tracking-tight">
                  {tText(cat.title_i18n, locale)}
                </h3>
                <p
                  className={`text-xs mt-2 leading-relaxed ${
                    isSelected ? "text-white/70" : "text-black/60"
                  }`}
                >
                  {tText(cat.subtitle_i18n, locale)}
                </p>
              </button>

              <div className="flex items-center gap-4 mt-5 pt-4 border-t border-current/15 text-xs font-semibold uppercase tracking-widest">
                <a
                  href={cat.file_url}
                  download
                  className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{tCommon("download_pdf")}</span>
                </a>
                <a
                  href={cat.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 opacity-75 hover:opacity-100"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <div className="lg:col-span-8 border border-black/15 bg-[#f7f7f6] p-4 md:p-8 flex flex-col min-h-[680px]">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-6 border-b border-black/10">
          <div>
            <p className="text-sm font-bold">{tText(active.title_i18n, locale)}</p>
            {numPages > 0 && (
              <p className="text-xs font-mono text-black/55 mt-0.5">
                {t("page_of", { page: pageNumber, total: numPages })}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pageNumber <= 1}
              onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="w-10 h-10 inline-flex items-center justify-center border border-black/20 bg-white hover:bg-black hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={numPages === 0 || pageNumber >= numPages}
              onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
              aria-label="Next page"
              className="w-10 h-10 inline-flex items-center justify-center border border-black/20 bg-white hover:bg-black hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <a
              href={active.file_url}
              download
              className="inline-flex items-center gap-1.5 px-4 h-10 bg-black text-white text-xs font-bold uppercase tracking-widest"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{tCommon("download_pdf")}</span>
            </a>
          </div>
        </div>

        <div className="flex-grow flex items-center justify-center overflow-auto">
          <PDFViewerClient
            file={active.file_url}
            pageNumber={pageNumber}
            onDocumentLoadSuccess={({ numPages: n }) => setNumPages(n)}
            loadingLabel={t("loading")}
          />
        </div>
      </div>
    </div>
  );
}
