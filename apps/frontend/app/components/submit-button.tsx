'use client';

import { useFormStatus } from 'react-dom';

interface SubmitButtonProps {
  label: string;
  pendingLabel?: string;
  variant?: 'primary' | 'danger';
  className?: string;
}

/** Form submit button that automatically shows a pending state via useFormStatus. */
export function SubmitButton({
  label,
  pendingLabel,
  variant = 'primary',
  className,
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  const base = 'rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:opacity-50';
  const variants: Record<string, string> = {
    primary: 'bg-[--color-primary] text-white hover:bg-[--color-primary-hover]',
    danger: 'bg-red-600 text-white hover:bg-red-700',
  };

  return (
    <button
      type="submit"
      disabled={pending}
      className={`${base} ${variants[variant]} ${className ?? ''}`}
    >
      {pending ? (pendingLabel ?? 'Saving...') : label}
    </button>
  );
}
