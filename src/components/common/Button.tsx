import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';
import { buttonClass, type Variant } from './button-styles';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
}

export function Button({ variant, loading, disabled, children, className = '', ...props }: Props) {
  return (
    <button {...props} disabled={disabled || loading} className={`${buttonClass(variant)} ${className}`}>
      {loading && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
