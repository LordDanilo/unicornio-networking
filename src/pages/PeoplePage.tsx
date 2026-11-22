import { Plus, Search, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ContactCard } from '../components/ContactCard';
import { EmptyState, PageHeader } from '../components/ui';
import { CATEGORIES } from '../data/categories';
import { useParticipantData } from '../hooks/useParticipantData';
import { useActiveParticipant } from '../hooks/useSession';
import type { CategoryId } from '../types';
import { normalize } from '../utils/format';

export function PeoplePage() {
  const participant = useActiveParticipant()!;
  const { contacts, answers } = useParticipantData(participant);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CategoryId | 'ALL'>('ALL');

  const q = normalize(query);
  const list = contacts.filter(
    (c) =>
      (filter === 'ALL' || c.category === filter) &&
      (!q || normalize([c.name, c.specialty, c.company, ...c.technologies].filter(Boolean).join(' ')).includes(q)),
  );

  return (
    <div>
      <PageHeader
        title="Mis personas"
        subtitle={`${contacts.length} en tu diario`}
        action={
          <Link to="/app/people/new" className="btn-primary hidden px-4 sm:inline-flex">
            <Plus className="h-5 w-5" /> Registrar
          </Link>
        }
      />

      {contacts.length > 0 && (
        <div className="mb-4 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-violet-300/50" />
            <input className="input pl-11" placeholder="Buscar por nombre, empresa o tecnología" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
            {[{ id: 'ALL' as const, label: 'Todas' }, ...CATEGORIES].map((c) => (
              <button
                key={c.id}
                onClick={() => setFilter(c.id)}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
                  filter === c.id ? 'border-violet-400 bg-violet-500/25 text-white' : 'border-white/10 bg-white/5 text-violet-200/70'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {contacts.length === 0 ? (
        <EmptyState
          icon={<UserPlus className="h-7 w-7" />}
          title="Tu diario está vacío"
          text="Registra a la primera persona que conozcas."
          action={
            <Link to="/app/people/new" className="btn-primary">
              <Plus className="h-5 w-5" /> Registrar persona
            </Link>
          }
        />
      ) : list.length === 0 ? (
        <p className="py-10 text-center text-sm text-violet-200/60">No hay resultados para esta búsqueda.</p>
      ) : (
        <div className="grid gap-2 lg:grid-cols-2">
          {list.map((c) => (
            <ContactCard key={c.id} contact={c} answers={answers.filter((a) => a.contactId === c.id).length} />
          ))}
        </div>
      )}
    </div>
  );
}
