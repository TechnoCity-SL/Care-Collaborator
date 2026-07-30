interface TagBadgeProps {
  label: string;
  variant?: 'light' | 'dark';
}

const VARIANT_CLASSES: Record<NonNullable<TagBadgeProps['variant']>, string> = {
  light: 'border-border text-text-body',
  dark: 'border-white/30 text-white/70',
};

export function TagBadge({ label, variant = 'light' }: TagBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium ${VARIANT_CLASSES[variant]}`}
    >
      {label}
    </span>
  );
}
