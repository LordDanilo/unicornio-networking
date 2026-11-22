import { AlertTriangle, ChevronDown, Save, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CategoryIcon } from '../components/icons';
import { PageHeader } from '../components/ui';
import { CATEGORIES, OTHER_SPECIALTY_SUGGESTIONS, isCategoryId } from '../data/categories';
import { useDb } from '../hooks/useDb';
import { useActiveParticipant } from '../hooks/useSession';
import { addContact, findDuplicate, updateContact } from '../services/contacts';
import type { CategoryId } from '../types';
import { normalizeLinkedin, parseTechnologies } from '../utils/format';

export function ContactFormPage() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const participant = useActiveParticipant()!;
  const state = useDb();
  const existing = id ? state.contacts.find((c) => c.id === id) : undefined;
  const isEdit = !!id;

  const presetCategory = params.get('category') ?? undefined;
  const [name, setName] = useState(existing?.name ?? '');
  const [category, setCategory] = useState<CategoryId | null>(
    existing?.category ?? (isCategoryId(presetCategory) ? presetCategory : null),
  );
  const [specialty, setSpecialty] = useState(existing?.specialty ?? '');
  const [company, setCompany] = useState(existing?.company ?? '');
  const [technologies, setTechnologies] = useState(existing?.technologies.join(', ') ?? '');
  const [linkedin, setLinkedin] = useState(existing?.linkedin ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [showMore, setShowMore] = useState(isEdit || category === 'OTHER');
  const [touched, setTouched] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);

  // Un participante solo puede editar sus propios contactos.
  if (isEdit && (!existing || existing.participantId !== participant.id)) return <Navigate to="/app/people" replace />;

  const duplicate = name.trim() && category ? findDuplicate(participant.id, name, category, existing?.id) : undefined;
  const valid = name.trim().length > 0 && category !== null;

  const save = (again: boolean) => {
    setTouched(true);
    if (!valid || !category) return;
    const input = {
      name,
      category,
      specialty,
      company,
      technologies: parseTechnologies(technologies),
      linkedin: normalizeLinkedin(linkedin),
      notes,
    };
    if (isEdit && existing) {
      updateContact(existing.id, input);
      navigate(`/app/people/${existing.id}`, { replace: true });
      return;
    }
    const created = addContact(participant.id, input);
    if (again) {
      setFlash(created.name);
      setName('');
      setSpecialty('');
      setCompany('');
      setTechnologies('');
      setLinkedin('');
      setNotes('');
      setTouched(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate(`/app/people/${created.id}?new=1`, { replace: true });
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    save(false);
  };

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title={isEdit ? 'Editar persona' : 'Registrar persona'} subtitle={isEdit ? undefined : 'Rápido: nombre y categoría. Lo demás, cuando quieras.'} back />

      {flash && (
        <div key={flash} className="mb-4 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100 animate-fade-up">
          ✓ <b>{flash}</b> quedó en tu diario. ¡Siguiente!
        </div>
      )}

      <form onSubmit={onSubmit} className="space-y-5 animate-fade-up">
        <div>
          <label htmlFor="c-name" className="label">
            Nombre *
          </label>
          <input
            id="c-name"
            className="input text-lg"
            placeholder="¿A quién conociste?"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus={!isEdit}
            maxLength={80}
          />
          {touched && !name.trim() && <p className="mt-1.5 text-sm text-rose-300">Escribe el nombre de la persona.</p>}
        </div>

        <div>
          <span className="label">Categoría *</span>
          <div className="grid grid-cols-2 gap-2">
            {CATEGORIES.map((c) => {
              const active = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCategory(c.id);
                    if (c.id === 'OTHER') setShowMore(true);
                  }}
                  aria-pressed={active}
                  className={`flex min-h-[56px] items-center gap-3 rounded-xl border px-3 text-left transition ${
                    active ? `${c.border} ${c.bg} ring-2 ring-offset-0 ring-violet-400/40` : 'border-white/10 bg-white/[0.03] hover:bg-white/5'
                  }`}
                >
                  <CategoryIcon category={c.id} className={`h-5 w-5 ${c.text}`} />
                  <span className="font-semibold">{c.label}</span>
                </button>
              );
            })}
          </div>
          {touched && !category && <p className="mt-1.5 text-sm text-rose-300">Elige una categoría.</p>}
        </div>

        {duplicate && (
          <div className="flex gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-sm text-amber-100">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
            <p>
              Ya registraste a <b>{duplicate.name}</b> en esta categoría.{' '}
              <Link to={`/app/people/${duplicate.id}`} className="underline">
                Ver ficha
              </Link>
              . Los duplicados no suman en logros ni rankings.
            </p>
          </div>
        )}

        <div>
          <button type="button" onClick={() => setShowMore((s) => !s)} className="flex w-full items-center justify-between rounded-xl px-1 py-2 text-sm font-medium text-violet-200">
            Más detalles (opcional)
            <ChevronDown className={`h-5 w-5 transition ${showMore ? 'rotate-180' : ''}`} />
          </button>
          {showMore && (
            <div className="mt-2 space-y-4 animate-fade-up">
              <div>
                <label htmlFor="c-spec" className="label">
                  {category === 'OTHER' ? 'Especialidad (escribe la que sea)' : 'Profesión o especialidad'}
                </label>
                <input
                  id="c-spec"
                  className="input"
                  placeholder={category === 'OTHER' ? 'Ej. UX/UI, Producto, Negocios…' : 'Ej. QA Automation, Backend…'}
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                />
                {category === 'OTHER' && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {OTHER_SPECIALTY_SUGGESTIONS.map((s) => (
                      <button key={s} type="button" onClick={() => setSpecialty(s)} className="chip hover:bg-white/10">
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label htmlFor="c-company" className="label">
                  Empresa
                </label>
                <input id="c-company" className="input" value={company} onChange={(e) => setCompany(e.target.value)} />
              </div>
              <div>
                <label htmlFor="c-tech" className="label">
                  Tecnologías que utiliza
                </label>
                <input id="c-tech" className="input" placeholder="Separadas por coma: React, Cypress…" value={technologies} onChange={(e) => setTechnologies(e.target.value)} />
              </div>
              <div>
                <label htmlFor="c-li" className="label">
                  LinkedIn
                </label>
                <input id="c-li" className="input" placeholder="URL o usuario" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} autoCapitalize="off" autoCorrect="off" />
              </div>
              <div>
                <label htmlFor="c-notes" className="label">
                  Notas generales
                </label>
                <textarea id="c-notes" className="input min-h-[96px] resize-y" value={notes} onChange={(e) => setNotes(e.target.value)} />
              </div>
            </div>
          )}
        </div>

        <div className="sticky bottom-24 z-10 space-y-2 md:static">
          <button type="submit" className="btn-primary w-full text-base">
            <Save className="h-5 w-5" /> {isEdit ? 'Guardar cambios' : 'Guardar'}
          </button>
          {!isEdit && (
            <button type="button" onClick={() => save(true)} className="btn-secondary w-full bg-night-900/90">
              <UserPlus className="h-5 w-5" /> Guardar y registrar otra
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
