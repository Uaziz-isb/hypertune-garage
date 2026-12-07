import React from 'react';
import { ChevronRight } from 'lucide-react';
import { PageId } from '../types';
import { BreadcrumbItem } from '../utils/breadcrumbs';

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  onNavigate: (page: PageId, slug?: string) => void;
  className?: string;
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items, onNavigate, className = '' }) => {
  if (!items || items.length <= 1) {
    return null;
  }

  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-slate-400">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <React.Fragment key={item.path}>
              <li>
                {isLast ? (
                  <span aria-current="page" className="text-cyan-400 font-semibold">
                    {item.label}
                  </span>
                ) : (
                  <a
                    href={item.path}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(item.page);
                    }}
                    className="hover:text-cyan-400 transition-colors font-semibold"
                  >
                    {item.label}
                  </a>
                )}
              </li>
              {!isLast && (
                <li aria-hidden="true" className="text-slate-600 select-none flex items-center">
                  <ChevronRight className="w-3.5 h-3.5" />
                </li>
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
};
