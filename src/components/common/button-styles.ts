const variants = {
  primary: 'bg-accent text-white hover:bg-accent-hover',
  secondary: 'border border-line bg-surface hover:border-ink/30',
  danger: 'border border-line bg-surface text-danger hover:border-danger/50',
};

export type Variant = keyof typeof variants;

export const buttonClass = (variant: Variant = 'primary') =>
  `inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]}`;
