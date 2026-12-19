"use client";

import { Document, Page, pdfjs } from "react-pdf";

if (typeof window !== "undefined") {
  pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
}

export default function PDFViewerClient({
  file,
  pageNumber,
  onDocumentLoadSuccess,
  loadingLabel = "Loading catalog...",
}: {
  file: string;
  pageNumber: number;
  onDocumentLoadSuccess: (doc: { numPages: number }) => void;
  loadingLabel?: string;
}) {
  return (
    <Document
      file={file}
      onLoadSuccess={onDocumentLoadSuccess}
      loading={
        <div className="flex items-center justify-center py-24 w-full text-sm font-mono uppercase tracking-widest text-black/50 animate-pulse">
          {loadingLabel}
        </div>
      }
      className="flex flex-col items-center w-full"
    >
      <div className="shadow-xl border border-black/15 bg-white max-w-full overflow-hidden">
        <Page
          pageNumber={pageNumber}
          width={680}
          renderTextLayer={false}
          renderAnnotationLayer={false}
          className="max-w-full !h-auto"
        />
      </div>
    </Document>
  );
}
