import { ChevronRight, MessageSquareQuote } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Contact } from '../types';
import { timeAgo } from '../utils/format';
import { Avatar, CategoryBadge } from './ui';

export function ContactCard({ contact, answers = 0, showCategory = true }: { contact: Contact; answers?: number; showCategory?: boolean }) {
  const subtitle = [contact.specialty, contact.company].filter(Boolean).join(' · ');
  return (
    <Link to={`/app/people/${contact.id}`} className="card card-hover flex items-center gap-3 p-3">
      <Avatar name={contact.name} category={contact.category} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate font-semibold text-white">{contact.name}</p>
          {showCategory && <CategoryBadge category={contact.category} />}
        </div>
        <p className="truncate text-sm text-violet-200/60">{subtitle || timeAgo(contact.createdAt)}</p>
      </div>
      {answers > 0 && (
        <span className="chip shrink-0" title="Respuestas registradas">
          <MessageSquareQuote className="h-3 w-3" />
          {answers}
        </span>
      )}
      <ChevronRight className="h-5 w-5 shrink-0 text-violet-300/50" />
    </Link>
  );
}
