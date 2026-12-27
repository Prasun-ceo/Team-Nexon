import { FileSearch } from 'lucide-react';

interface LoadingViewProps {
  previewUrl: string | null;
  onCancel: () => void;
}

export function LoadingView({ previewUrl, onCancel }: LoadingViewProps) {
  return (
    <section
      className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-14 text-center sm:px-6"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-[#DFE4E1] bg-white">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Prescription photo being read"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover opacity-55"
          />
        ) : (
          <FileSearch className="h-10 w-10 text-[#0F5C4D]" aria-hidden="true" />
        )}
        <div
          className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-3 h-1 bg-[#0F5C4D]/75 blur-[1px]"
          aria-hidden="true"
        />
      </div>

      <h1 className="font-display mt-7 text-2xl font-semibold tracking-[-0.015em] text-[#17221E] sm:text-3xl">
        Reading your parcha…
      </h1>

      <p className="mt-2 max-w-[34ch] text-lg leading-relaxed text-[#3E4A45]">
        Copying only what is clearly visible on the page. Your photo is not saved.
      </p>

      <button
        type="button"
        onClick={onCancel}
        className="mt-8 min-h-[48px] rounded-xl border border-[#BFC9C4] bg-white px-6 py-2.5 text-lg font-medium text-[#17221E] transition-colors duration-150 hover:bg-[#F1F4F2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
      >
        Cancel
      </button>
    </section>
  );
}
