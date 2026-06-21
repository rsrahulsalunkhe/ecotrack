import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  glow?: boolean;
}

/** Glassmorphic card component with optional glow effect */
export function Card({ children, className = '', glow = false }: CardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-all duration-300 hover:border-white/20 hover:bg-white/[0.07] ${
        glow
          ? 'shadow-lg shadow-emerald-500/5 hover:shadow-emerald-500/10'
          : ''
      } ${className}`}
    >
      {children}
    </div>
  );
}
