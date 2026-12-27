export function Footer() {
  return (
    <footer className="mt-auto border-t border-[#DFE4E1] bg-[#F7F8F7]">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-center px-4 py-5 text-center sm:px-6 lg:px-8">
        <p className="text-lg font-medium leading-snug text-[#17221E]">
          Check with your doctor or pharmacist.{' '}
          <span className="whitespace-nowrap font-semibold tabular-nums text-[#9B2226]">
            Emergency: 112.
          </span>
        </p>
      </div>
    </footer>
  );
}
