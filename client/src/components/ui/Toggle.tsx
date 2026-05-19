import { cn } from '@/lib/utils';

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  size?: 'sm' | 'md';
}

export function Toggle({ checked, onChange, label, size = 'md' }: ToggleProps) {
  const sizes = {
    sm: { track: 'w-9 h-5', thumb: 'w-3.5 h-3.5', translate: 'translate-x-4' },
    md: { track: 'w-12 h-6', thumb: 'w-4.5 h-4.5', translate: 'translate-x-6' },
  };
  const s = sizes[size];

  return (
    <label className="inline-flex items-center gap-3 cursor-pointer">
      <div
        className={cn(
          'relative rounded-full transition-colors duration-200 p-0.5',
          s.track,
          checked ? 'bg-primary-600' : 'bg-slate-300 dark:bg-slate-600'
        )}
        onClick={() => onChange(!checked)}
        role="switch"
        aria-checked={checked}
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === ' ' || e.key === 'Enter') onChange(!checked); }}
      >
        <div
          className={cn(
            'rounded-full bg-white transition-transform duration-200 shadow-sm',
            size === 'sm' ? 'w-3.5 h-3.5' : 'w-[18px] h-[18px]',
            checked ? (size === 'sm' ? 'translate-x-4' : 'translate-x-6') : 'translate-x-0'
          )}
        />
      </div>
      {label && <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{label}</span>}
    </label>
  );
}
