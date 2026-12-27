import { useEffect, useRef } from 'react';
import { Camera, Upload, X } from 'lucide-react';

interface SourceSheetProps {
  open: boolean;
  onClose: () => void;
  onFileSelected: (file: File) => void;
}

export function SourceSheet({ open, onClose, onFileSelected }: SourceSheetProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open, onClose]);

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) {
      onClose();
      onFileSelected(file);
    }
  };

  if (!open) {
    return (
      <>
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/jpeg,image/png"
          capture="environment"
          className="hidden"
          onChange={handleInputChange}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png"
          className="hidden"
          onChange={handleInputChange}
        />
      </>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="source-sheet-title"
    >
      <div
        className="absolute inset-0 bg-[#17221E]/40 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="animate-sheet-up relative z-10 w-full max-w-md rounded-t-2xl border border-[#DFE4E1] bg-white p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-xl sm:rounded-2xl sm:p-6">
        <div
          className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#DFE4E1] sm:hidden"
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="source-sheet-title"
              className="font-display text-xl font-semibold tracking-[-0.015em] text-[#17221E]"
            >
              Add a prescription photo
            </h2>
            <p className="mt-1 text-sm text-[#52605B]">
              JPG or PNG, up to 8 MB. Take the photo flat in good light.
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg text-[#52605B] transition-colors hover:bg-[#F7F8F7] hover:text-[#17221E] focus-visible:outline-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            className="flex min-h-[56px] w-full items-center gap-4 rounded-xl bg-[#0F5C4D] px-5 py-3.5 text-left text-white transition-colors duration-150 hover:bg-[#0B483C] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
          >
            <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span className="flex flex-col">
              <span className="text-base font-semibold leading-tight">Take photo</span>
              <span className="mt-0.5 text-xs text-white/80">Open your phone camera</span>
            </span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[56px] w-full items-center gap-4 rounded-xl border border-[#DFE4E1] bg-white px-5 py-3.5 text-left text-[#17221E] transition-colors duration-150 hover:bg-[#F7F8F7] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
          >
            <Upload className="h-5 w-5 shrink-0 text-[#0F5C4D]" aria-hidden="true" />
            <span className="flex flex-col">
              <span className="text-base font-semibold leading-tight">Choose from device</span>
              <span className="mt-0.5 text-xs text-[#52605B]">Select a JPG or PNG file</span>
            </span>
          </button>
        </div>

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/jpeg,image/png"
          capture="environment"
          className="hidden"
          onChange={handleInputChange}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png"
          className="hidden"
          onChange={handleInputChange}
        />
      </div>
    </div>
  );
}
