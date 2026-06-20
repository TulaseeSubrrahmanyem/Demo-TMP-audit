import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const STEPS = [
  { number: 1, label: 'Account Details' },
  { number: 2, label: 'Carrier Links' },
  { number: 3, label: 'Review & Confirm' },
] as const;

interface StepIndicatorProps {
  current: 1 | 2 | 3;
}

export default function StepIndicator({ current }: StepIndicatorProps) {
  return (
    <div className="flex items-start w-full max-w-2xl">
      {STEPS.map((step, i) => {
        const done = step.number < current;
        const active = step.number === current;
        return (
          <React.Fragment key={step.number}>
            <div className="flex flex-col items-center gap-2">
              <div
                className={cn(
                  'w-9 h-9 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-colors',
                  done && 'bg-primary border-primary text-primary-foreground',
                  active && 'border-primary text-primary bg-background',
                  !done && !active && 'border-border text-muted-foreground bg-background',
                )}
              >
                {done ? <Check size={15} strokeWidth={2.5} /> : step.number}
              </div>
              <span
                className={cn(
                  'text-xs whitespace-nowrap font-medium',
                  active ? 'text-foreground' : done ? 'text-primary' : 'text-muted-foreground',
                )}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={cn(
                  'flex-1 h-0.5 mt-4.5 mx-4',
                  step.number < current ? 'bg-primary' : 'bg-border',
                )}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
