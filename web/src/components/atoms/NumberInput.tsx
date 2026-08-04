interface NumberInputProps {
  id: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  className?: string;
}

export function NumberInput({ id, value, min, max, onChange, className = '' }: NumberInputProps) {
  return (
    <input
      id={id}
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      value={value}
      onChange={(event) => {
        const parsed = Number(event.target.value);
        const clamped =
          max !== undefined ? Math.min(max, Number.isNaN(parsed) ? 0 : parsed) : Number.isNaN(parsed) ? 0 : parsed;
        onChange(clamped);
      }}
      className={`w-full rounded-[12px] border border-border bg-white px-4 py-3 font-body text-[14px] font-medium text-text-card
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue focus-visible:ring-offset-2
        ${className}`}
    />
  );
}
