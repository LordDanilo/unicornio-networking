import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCategory } from '../data/categories';
import type { CategoryId } from '../types';
import { initials } from '../utils/format';
import { CategoryIcon } from './icons';

export function PageHeader({ title, subtitle, back, action }: { title: ReactNode; subtitle?: ReactNode; back?: string | boolean; action?: ReactNode }) {
  const navigate = useNavigate();
  return (
    <div className="mb-5 flex items-start gap-3 animate-fade-up">
      {back && (
        <button
          type="button"
          onClick={() => (typeof back === 'string' ? navigate(back) : navigate(-1))}
          className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-violet-100 transition hover:bg-white/10"
          aria-label="Volver"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="font-display text-2xl font-bold leading-tight tracking-tight text-white">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-violet-200/70">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function CategoryBadge({ category, size = 'sm' }: { category: CategoryId; size?: 'sm' | 'md' }) {
  const meta = getCategory(category);
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border ${meta.border} ${meta.bg} ${meta.text} font-semibold ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'
      }`}
    >
      <CategoryIcon category={category} className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />
      {meta.label}
    </span>
  );
}

export function Avatar({ name, category, size = 'md' }: { name: string; category?: CategoryId; size?: 'sm' | 'md' | 'lg' }) {
  const meta = category ? getCategory(category) : undefined;
  const dims = size === 'lg' ? 'h-16 w-16 text-xl' : size === 'sm' ? 'h-9 w-9 text-xs' : 'h-11 w-11 text-sm';
  return (
    <div
      className={`grid ${dims} shrink-0 place-items-center rounded-2xl border font-display font-bold ${
        meta ? `${meta.border} ${meta.bg} ${meta.text}` : 'border-violet-400/30 bg-violet-500/15 text-violet-200'
      }`}
    >
      {initials(name) || '?'}
    </div>
  );
}

export function EmptyState({ icon, title, text, action }: { icon: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-10 text-center">
      <div className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-violet-500/15 text-violet-300">{icon}</div>
      <p className="font-display font-semibold text-white">{title}</p>
      {text && <p className="mt-1 max-w-xs text-sm text-violet-200/60">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Burbuja roja con número (estilo "mensajes nuevos"). */
export function CountBadge({ count, className = '' }: { count: number; className?: string }) {
  return (
    <span
      className={`grid h-5 min-w-[20px] place-items-center rounded-full bg-rose-500 px-1.5 text-[11px] font-bold leading-none text-white shadow-md shadow-rose-900/50 ring-2 ring-night-900 animate-pop-in ${className}`}
      aria-label={`${count} nuevos`}
    >
      {count > 9 ? '9+' : count}
    </span>
  );
}

export function ProgressBar({ value, max, className = '' }: { value: number; max: number; className?: string }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className={`h-2 overflow-hidden rounded-full bg-white/10 ${className}`}>
      <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-all duration-500" style={{ width: `${pct}%` }} />
    </div>
  );
}
