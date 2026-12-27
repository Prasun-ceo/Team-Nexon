interface StepIndicatorProps {
  activeStep: 'scan' | 'check' | 'schedule';
}

const STEPS: Array<{ key: 'scan' | 'check' | 'schedule'; label: string }> = [
  { key: 'scan', label: 'Scan' },
  { key: 'check', label: 'Check' },
  { key: 'schedule', label: 'Schedule' },
];

export function StepIndicator({ activeStep }: StepIndicatorProps) {
  const activeIndex = STEPS.findIndex((step) => step.key === activeStep);

  return (
    <nav
      aria-label="Progress"
      className="border-b border-[#DFE4E1] bg-white"
    >
      <ol className="mx-auto grid w-full max-w-5xl grid-cols-3 px-4 py-3 sm:px-6 lg:px-8">
        {STEPS.map((step, index) => {
          const isCurrent = index === activeIndex;
          const isDone = index < activeIndex;
          return (
            <li
              key={step.key}
              aria-current={isCurrent ? 'step' : undefined}
              className="flex min-w-0 flex-col items-center justify-center text-center"
            >
              <span
                className={`w-full whitespace-nowrap text-lg leading-tight ${
                  isCurrent
                    ? 'font-bold text-[#0F5C4D]'
                    : isDone
                      ? 'font-medium text-[#17221E]'
                      : 'font-normal text-[#3E4A45]'
                }`}
              >
                {step.label}
              </span>
              <span
                aria-hidden="true"
                className={`mt-2 h-1 w-full max-w-[96px] rounded-full ${
                  isCurrent
                    ? 'bg-[#0F5C4D]'
                    : isDone
                      ? 'bg-[#0F5C4D]/45'
                      : 'bg-[#DFE4E1]'
                }`}
              />
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
