import { Link } from "@/i18n/routing";

export default function NotFound() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-6 text-center space-y-5">
      <p className="text-xs font-mono uppercase tracking-[0.25em] text-black/50">
        404 · Page Not Found
      </p>
      <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
        Signal Out of Range.
      </h1>
      <Link
        href="/"
        className="inline-flex items-center px-6 py-3.5 bg-black text-white text-xs font-bold uppercase tracking-widest"
      >
        Return Home
      </Link>
    </div>
  );
}
