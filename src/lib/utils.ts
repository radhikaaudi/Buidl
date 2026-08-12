import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind class lists, last-wins on conflicts.
 *
 * The shadcn/21st.dev convention. `clsx` flattens conditionals and arrays;
 * `twMerge` then resolves genuine conflicts, so a caller passing `p-2` to a
 * component with a built-in `p-7` gets `p-2` instead of both classes racing on
 * specificity.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
