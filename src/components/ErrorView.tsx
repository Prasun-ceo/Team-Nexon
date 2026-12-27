import { AlertCircle, Camera, FileText } from 'lucide-react';
import type { AppErrorState } from '../types';

interface ErrorViewProps {
  error: AppErrorState;
  onRetryScan: () => void;
  onTrySample: () => void;
}

export function ErrorView({ error, onRetryScan, onTrySample }: ErrorViewProps) {
  return (
    <section className="animate-fade-in-up mx-auto flex w-full max-w-lg flex-1 flex-col items-center justify-center px-4 py-12 text-center sm:px-6">
      <div className="w-full rounded-2xl border border-[#DFE4E1] bg-white p-6 sm:p-8">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FBEFEF] text-[#9B2226]">
          <AlertCircle className="h-6 w-6" aria-hidden="true" />
        </div>

        <h1 className="font-display mt-5 text-2xl font-semibold tracking-[-0.015em] text-[#17221E] sm:text-3xl">
          {error.title}
        </h1>

        <p className="mt-2 text-lg leading-relaxed text-[#3E4A45]">{error.message}</p>

        {error.previewUrl ? (
          <div className="mx-auto mt-5 max-w-[220px] overflow-hidden rounded-xl border border-[#DFE4E1] bg-[#F7F8F7]">
            <img
              src={error.previewUrl}
              alt="Uploaded image that could not be read as a prescription"
              referrerPolicy="no-referrer"
              className="max-h-44 w-full object-contain"
            />
          </div>
        ) : null}

        <div className="mt-7 flex flex-col gap-3">
          <button
            type="button"
            onClick={onRetryScan}
            className="flex min-h-[54px] w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-xl bg-[#0F5C4D] px-6 py-3.5 text-lg font-semibold text-white transition-colors duration-150 hover:bg-[#0B483C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
          >
            <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{error.retryLabel ?? 'Scan another photo'}</span>
          </button>

          <button
            type="button"
            onClick={onTrySample}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#BFC9C4] bg-white px-5 py-2.5 text-lg font-medium text-[#17221E] transition-colors duration-150 hover:bg-[#F7F8F7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
          >
            <FileText className="h-5 w-5 shrink-0 text-[#3E4A45]" aria-hidden="true" />
            <span>Try sample</span>
          </button>
        </div>
      </div>
    </section>
  );
}
