/**
 * Merge class names, resolving Tailwind conflicts (the last one wins):
 * cn('px-2', isActive && 'bg-primary', 'px-4') → 'bg-primary px-4'
 */
export { cn } from 'cn';
