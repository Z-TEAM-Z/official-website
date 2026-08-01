import type { FieldNoteEntry } from './field-notes';

const ACCESS_META = {
  public: {
    label: '公开',
    singular: '公开笔记',
    eyebrow: '公开',
    description: '完整内容对所有访客开放。',
  },
  preview: {
    label: '预览',
    singular: '预览笔记',
    eyebrow: '预览',
    description: '公开页面会呈现背景与开篇，其余内容面向已登录的成员开放。',
  },
  member: {
    label: '仅限成员',
    singular: '成员笔记',
    eyebrow: '成员',
    description: '这篇笔记仅向已登录的读者与项目成员开放。',
  },
  private: {
    label: '私密',
    singular: '私密笔记',
    eyebrow: '私密',
    description: '这篇笔记不会出现在公开归档中。',
  },
} as const;

type FieldNoteAccess = keyof typeof ACCESS_META;

function stripMarkdownForPreview(value: string): string {
  return value
    .replace(/!\[([^\]]*)\]\([^)]+\)/gu, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/gu, '$1')
    .replace(/`([^`]+)`/gu, '$1')
    .replace(/\*\*([^*]+)\*\*/gu, '$1')
    .replace(/\*([^*]+)\*/gu, '$1')
    .replace(/_{1,2}([^_]+)_{1,2}/gu, '$1')
    .replace(/\s+/gu, ' ')
    .trim();
}

export function getFieldNoteAccess(note: FieldNoteEntry): FieldNoteAccess {
  return (note.data.access ?? (note.data.featured ? 'public' : 'preview')) as FieldNoteAccess;
}

export function getFieldNoteAccessMeta(note: FieldNoteEntry) {
  return ACCESS_META[getFieldNoteAccess(note)];
}

export function getFieldNoteAccessCounts(notes: FieldNoteEntry[]) {
  const counts: Record<FieldNoteAccess, number> = {
    public: 0,
    preview: 0,
    member: 0,
    private: 0,
  };

  for (const note of notes) {
    counts[getFieldNoteAccess(note)] += 1;
  }

  return {
    ...counts,
    visible: counts.public + counts.preview + counts.member,
  };
}

export function getVisibleFieldNotes(notes: FieldNoteEntry[]): FieldNoteEntry[] {
  return notes.filter((note) => getFieldNoteAccess(note) !== 'private');
}

export function canReadFullFieldNote(note: FieldNoteEntry, isSignedIn = false): boolean {
  const access = getFieldNoteAccess(note);

  if (access === 'public') {
    return true;
  }

  return isSignedIn && access !== 'private';
}

export function getFieldNotePreviewParagraphs(note: FieldNoteEntry, limit = 2): string[] {
  const [publicBody] = note.body
    .replace(/^---[\s\S]*?---\s*/u, '')
    .replace(/```[\s\S]*?```/gu, '')
    .split(/<!--\s*(?:more|preview-end|paywall)\s*-->/iu);

  const paragraphs = publicBody
    .split(/\n{2,}/u)
    .map((chunk) =>
      chunk
        .split('\n')
        .map((line) => line.replace(/^\s{0,3}>\s?/u, '').trim())
        .filter(Boolean)
        .join(' '),
    )
    .filter((chunk) => !/^(?:#{1,6}\s|[-*+]\s|\d+\.\s|!\[)/u.test(chunk))
    .map(stripMarkdownForPreview)
    .filter((chunk) => chunk.length > 40)
    .slice(0, limit);

  return paragraphs.length > 0 ? paragraphs : [note.data.summary ?? note.data.description];
}

export type { FieldNoteAccess };
