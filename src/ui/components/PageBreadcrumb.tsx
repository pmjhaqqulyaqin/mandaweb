import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  to?: string;
}

export interface PageBreadcrumbProps {
  items: BreadcrumbItem[];
  variant?: 'light' | 'dark';
  className?: string;
}

export const PageBreadcrumb = ({ items, variant = 'dark', className = '' }: PageBreadcrumbProps) => {
  const isLightText = variant === 'dark';

  return (
    <nav aria-label="Breadcrumb" className={`text-xs sm:text-[13px] font-medium ${className}`}>
      <ol className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        <li className="inline-flex items-center">
          <Link
            to="/"
            className={`inline-flex items-center gap-1.5 transition-colors rounded px-1 py-0.5 ${
              isLightText
                ? 'text-white/80 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/50'
                : 'text-text-secondary hover:text-primary dark:text-text-darkSecondary dark:hover:text-emerald-300'
            }`}
          >
            <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Beranda</span>
          </Link>
        </li>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5 sm:gap-2 min-w-0">
              <ChevronRight
                className={`w-3.5 h-3.5 shrink-0 ${isLightText ? 'text-white/45' : 'text-text-secondary/50'}`}
                aria-hidden="true"
              />
              {item.to && !isLast ? (
                <Link
                  to={item.to}
                  className={`truncate max-w-[180px] sm:max-w-[260px] transition-colors rounded px-1 py-0.5 ${
                    isLightText
                      ? 'text-white/80 hover:text-white'
                      : 'text-text-secondary hover:text-primary dark:text-text-darkSecondary dark:hover:text-emerald-300'
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? 'page' : undefined}
                  className={`truncate max-w-[220px] sm:max-w-md font-semibold ${
                    isLightText ? 'text-white' : 'text-text-primary dark:text-text-darkPrimary'
                  }`}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
