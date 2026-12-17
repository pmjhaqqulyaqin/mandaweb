import React from 'react';
import { FileSearch } from 'lucide-react';

export interface EditorialEmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const EditorialEmptyState = ({
  title,
  description,
  icon,
  action,
  className = '',
}: EditorialEmptyStateProps) => {
  return (
    <div
      className={`rounded-2xl border border-border-light dark:border-border-dark bg-white dark:bg-background-dark-elevated p-8 sm:p-12 text-center shadow-sm ${className}`}
    >
      <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#E8F1EA] dark:bg-[#145C3B]/30 text-[#145C3B] dark:text-[#6EE7B7] flex items-center justify-center border border-[#145C3B]/15">
        {icon || <FileSearch className="w-6 h-6" aria-hidden="true" />}
      </div>
      <h3 className="text-lg sm:text-xl font-heading font-bold text-text-primary dark:text-text-darkPrimary">
        {title}
      </h3>
      <p className="mt-2 text-sm sm:text-base text-text-secondary dark:text-text-darkSecondary max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
};
