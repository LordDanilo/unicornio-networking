import { Plus, UserPlus } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ContactCard } from '../components/ContactCard';
import { CategoryIcon } from '../components/icons';
import { EmptyState, PageHeader } from '../components/ui';
import { getCategory, isCategoryId } from '../data/categories';
import { useParticipantData } from '../hooks/useParticipantData';
import { useActiveParticipant } from '../hooks/useSession';

export function CategoryPage() {
  const { category } = useParams();
  const participant = useActiveParticipant()!;
  const { contacts, answers } = useParticipantData(participant);

  if (!isCategoryId(category)) return <Navigate to="/app" replace />;
  const meta = getCategory(category);
  const list = contacts.filter((c) => c.category === category);

  return (
    <div>
      <PageHeader title={meta.label} back="/app" />

      <section className={`card relative mb-6 overflow-hidden bg-gradient-to-br ${meta.gradient} p-5 animate-fade-up`}>
        <div className="flex items-start gap-4">
          <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${meta.bg} ${meta.text}`}>
            <CategoryIcon category={category} className="h-7 w-7" />
          </div>
          <div className="flex-1">
            <p className="font-display text-4xl font-bold leading-none">{list.length}</p>
            <p className="text-sm text-violet-100/70">{list.length === 1 ? 'persona registrada' : 'personas registradas'}</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-violet-100/70">{meta.description}</p>
        <Link to={`/app/people/new?category=${category}`} className="btn-primary mt-5 w-full sm:w-auto">
          <Plus className="h-5 w-5" /> Agregar persona de {meta.label}
        </Link>
      </section>

      {list.length === 0 ? (
        <EmptyState icon={<UserPlus className="h-7 w-7" />} title={`Sin personas de ${meta.label} todavía`} text="¡Ve a buscar a alguien de esta categoría!" />
      ) : (
        <div className="grid gap-2 lg:grid-cols-2">
          {list.map((c) => (
            <ContactCard key={c.id} contact={c} showCategory={false} answers={answers.filter((a) => a.contactId === c.id).length} />
          ))}
        </div>
      )}
    </div>
  );
}
