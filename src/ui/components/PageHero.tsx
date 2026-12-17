import React from 'react';
import { PageBreadcrumb, type BreadcrumbItem } from './PageBreadcrumb';

export interface PageHeroProps {
  title: string;
  subtitle?: string;
  eyebrow?: string;
  breadcrumbs?: BreadcrumbItem[];
  icon?: React.ReactNode;
  rightSlot?: React.ReactNode;
  children?: React.ReactNode;
}

export const PageHero = ({
  title,
  subtitle,
  eyebrow,
  breadcrumbs = [],
  icon,
  rightSlot,
  children,
}: PageHeroProps) => {
  return (
    <section
      className="relative overflow-hidden bg-gradient-to-br from-[#0E442B] via-[#145C3B] to-[#1D6B46] text-white border-b border-white/10"
      aria-labelledby="page-hero-title"
    >
      {/* Subtle Organic Architectural Grid Accent */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.8) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-[#26764F]/40 blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9 sm:py-12 lg:py-14">
        {breadcrumbs.length > 0 && (
          <div className="mb-4 sm:mb-5">
            <PageBreadcrumb items={breadcrumbs} variant="dark" />
          </div>
        )}

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            {eyebrow && (
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[#E8F1EA] text-xs font-semibold uppercase tracking-wider mb-3.5 backdrop-blur-sm">
                {icon && <span className="shrink-0 text-[#A7F3D0]">{icon}</span>}
                <span>{eyebrow}</span>
              </div>
            )}

            <h1
              id="page-hero-title"
              className="text-2xl sm:text-4xl lg:text-[2.625rem] font-heading font-extrabold tracking-tight text-white leading-[1.15]"
            >
              {title}
            </h1>

            {subtitle && (
              <p className="mt-3 sm:mt-4 text-sm sm:text-base lg:text-[17px] text-[#E8F1EA]/90 leading-relaxed max-w-2xl font-normal">
                {subtitle}
              </p>
            )}
          </div>

          {rightSlot && <div className="shrink-0">{rightSlot}</div>}
        </div>

        {children && <div className="mt-6 sm:mt-8">{children}</div>}
      </div>
    </section>
  );
};
