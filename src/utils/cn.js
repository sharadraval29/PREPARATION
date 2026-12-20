import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Combines Tailwind classes conditionally and resolves conflicts.
 * Uses clsx and tailwind-merge under the hood.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
