interface HeaderProps {
  showReset: boolean;
  onReset: () => void;
}

export function Header({ showReset, onReset }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 min-h-[60px] border-b border-[#DFE4E1] bg-[#F7F8F7]/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-[60px] w-full max-w-5xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onReset}
          className="font-display min-h-[48px] shrink-0 whitespace-nowrap rounded-sm px-1 text-xl font-semibold tracking-[-0.02em] text-[#17221E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer sm:text-2xl"
        >
          Parcha Saathi
        </button>

        {showReset ? (
          <button
            type="button"
            onClick={onReset}
            className="min-h-[48px] shrink-0 whitespace-nowrap rounded-xl border border-[#BFC9C4] bg-white px-3.5 py-2 text-lg font-medium text-[#0F5C4D] transition-colors duration-150 hover:bg-[#EAF2F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5C4D] cursor-pointer"
          >
            Start again
          </button>
        ) : (
          <span className="sr-only">Home</span>
        )}
      </div>
    </header>
  );
}
