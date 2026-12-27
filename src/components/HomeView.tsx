import { AlertTriangle, Camera, FileText } from 'lucide-react';

interface HomeViewProps {
  onScanClick: () => void;
  onTrySample: () => void;
}

export function HomeView({ onScanClick, onTrySample }: HomeViewProps) {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <div className="grid w-full grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
        <div className="flex flex-col justify-center lg:col-span-6">
          <h1 className="font-display text-balance text-[clamp(2.5rem,5vw,3.75rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#17221E]">
            Parcha Saathi
          </h1>

          <p className="mt-4 max-w-[44ch] text-lg leading-relaxed text-[#52605B]">
            Read back exactly what is written on a prescription—never diagnoses, advises, or changes doses.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:max-w-sm">
            <button
              type="button"
              onClick={onScanClick}
              className="flex min-h-[58px] w-full items-center justify-center gap-3 whitespace-nowrap rounded-xl bg-[#0F5C4D] px-6 py-4 text-base font-semibold text-white transition-all duration-150 hover:bg-[#0B483C] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
            >
              <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Scan parcha</span>
            </button>

            <button
              type="button"
              onClick={onTrySample}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-[#DFE4E1] bg-white px-6 py-3 text-base font-medium text-[#17221E] transition-colors duration-150 hover:bg-[#F1F4F2] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
            >
              <FileText className="h-4 w-4 shrink-0 text-[#52605B]" aria-hidden="true" />
              <span>Try sample</span>
            </button>
          </div>

          <p className="mt-5 text-xs text-[#52605B]">
            JPG or PNG up to 8 MB · Photos and text are never saved or logged.
          </p>
        </div>

        {/* Desktop specimen preview to balance the 2-column layout without adding clutter */}
        <div
          className="hidden flex-col justify-center lg:col-span-6 lg:flex"
          aria-hidden="true"
        >
          <div className="rounded-2xl border border-[#DFE4E1] bg-white p-7">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#EDF0EE] pb-4">
              <span className="text-sm font-semibold text-[#17221E]">Example readback</span>
              <span className="text-xs text-[#52605B]">Verbatim copy</span>
            </div>

            <div className="divide-y divide-[#EDF0EE]">
              <div className="py-5">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-base font-semibold text-[#17221E]">Paracetamol</p>
                  <p className="tabular-nums text-sm text-[#52605B]">500 mg</p>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-x-4 gap-y-2 text-xs">
                  <div>
                    <dt className="text-[#52605B]">Dose</dt>
                    <dd className="mt-0.5 font-medium text-[#17221E]">1 tab</dd>
                  </div>
                  <div>
                    <dt className="text-[#52605B]">As written</dt>
                    <dd className="mt-0.5 font-medium tabular-nums text-[#17221E]">1-0-1</dd>
                  </div>
                  <div>
                    <dt className="text-[#52605B]">Duration</dt>
                    <dd className="mt-0.5 font-medium tabular-nums text-[#17221E]">3 days</dd>
                  </div>
                </dl>
              </div>

              <div className="py-5">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-base font-semibold text-[#17221E]">Cetirizine</p>
                  <p className="inline-flex items-center gap-1 text-xs font-medium text-[#8C4E00]">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    <span>Strength unclear</span>
                  </p>
                </div>
                <dl className="mt-3 grid grid-cols-3 gap-x-4 gap-y-2 text-xs">
                  <div>
                    <dt className="text-[#52605B]">Dose</dt>
                    <dd className="mt-0.5 font-medium text-[#17221E]">1 tab</dd>
                  </div>
                  <div>
                    <dt className="text-[#52605B]">As written</dt>
                    <dd className="mt-0.5 font-medium text-[#17221E]">HS</dd>
                  </div>
                  <div>
                    <dt className="text-[#52605B]">Food</dt>
                    <dd className="mt-0.5 font-medium text-[#17221E]">After dinner</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="border-t border-[#EDF0EE] pt-4 text-xs text-[#52605B]">
              Unclear handwriting is flagged for you to verify—never guessed.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
