interface HeaderProps {
  showReset: boolean;
  onReset: () => void;
}

export function Header({ showReset, onReset }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-[#DFE4E1] bg-[#F7F8F7]/90 backdrop-blur-md">
      <div className="mx-auto flex h-full w-full max-w-5xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onReset}
          className="font-display shrink-0 whitespace-nowrap text-xl font-semibold tracking-[-0.02em] text-[#17221E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F5C4D] rounded-sm cursor-pointer"
        >
          Parcha Saathi
        </button>

        {showReset ? (
          <button
            type="button"
            onClick={onReset}
            className="min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-[#0F5C4D] transition-colors duration-150 hover:bg-[#EAF2F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
          >
            New scan
          </button>
        ) : (
          <span className="sr-only">Home</span>
        )}
      </div>
    </header>
  );
}
