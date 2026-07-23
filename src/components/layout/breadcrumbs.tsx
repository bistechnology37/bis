import { Fragment } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1 text-xs text-fg-tertiary">
        {items.map((item, i) => {
          const is_last = i === items.length - 1;
          return (
            <Fragment key={i}>
              <li>
                {item.href && !is_last ? (
                  <Link href={item.href} className="hover:text-fg">
                    {item.label}
                  </Link>
                ) : (
                  <span aria-current={is_last ? 'page' : undefined} className={is_last ? 'font-medium text-fg-secondary' : ''}>
                    {item.label}
                  </span>
                )}
              </li>
              {!is_last ? <ChevronRight className="rtl-flip size-3.5" aria-hidden /> : null}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
