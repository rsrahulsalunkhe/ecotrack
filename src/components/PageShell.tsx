import type { ReactNode } from 'react';

interface PageShellProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

/** Consistent page wrapper with title + subtitle */
export function PageShell({ title, subtitle, children }: PageShellProps) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-2 text-base text-slate-400">{subtitle}</p>
        )}
      </div>
      {children}
    </main>
  );
}
