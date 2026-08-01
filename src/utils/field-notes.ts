import { getCollection, type CollectionEntry } from 'astro:content';
import { getFieldNoteAccess, getVisibleFieldNotes } from './field-note-access';

const FORMAT_META = {
  tutorial: {
    label: '教程',
    singular: '教程',
    eyebrow: '教程',
    description: '从背景到落地，一步步讲清楚。',
  },
  playbook: {
    label: '方法手册',
    singular: '方法手册',
    eyebrow: '方法手册',
    description: '为反复出现的问题准备的可复用做法。',
  },
  reference: {
    label: '参考资料',
    singular: '参考',
    eyebrow: '参考',
    description: '在真实工作中随手查阅的紧凑笔记。',
  },
  'case-study': {
    label: '案例复盘',
    singular: '案例复盘',
    eyebrow: '案例',
    description: '把决策、约束与结果放在一起回看。',
  },
  essay: {
    label: '随笔',
    singular: '随笔',
    eyebrow: '随笔',
    description: '从明确立场出发，梳理方法与设计判断。',
  },
} as const;

const TOPIC_META = {
  agent: {
    label: '智能体',
    eyebrow: '智能体',
    accent: 'agent',
  },
  prompt: {
    label: '提示词设计',
    eyebrow: '提示词',
    accent: 'prompt',
  },
  workflow: {
    label: '工作流',
    eyebrow: '工作流',
    accent: 'workflow',
  },
  automation: {
    label: '自动化',
    eyebrow: '自动化',
    accent: 'automation',
  },
  frontend: {
    label: '前端',
    eyebrow: '前端',
    accent: 'frontend',
  },
  'knowledge-base': {
    label: '知识库',
    eyebrow: '知识库',
    accent: 'knowledge',
  },
  'design-system': {
    label: '设计系统',
    eyebrow: '设计',
    accent: 'design',
  },
  motion: {
    label: '动效',
    eyebrow: '动效',
    accent: 'motion',
  },
  deployment: {
    label: '部署',
    eyebrow: '部署',
    accent: 'deployment',
  },
} as const;

const LEVEL_META = {
  starter: '入门',
  intermediate: '进阶',
  advanced: '深入',
} as const;

const PROJECT_META = {
  website: 'AI 官网',
  'knowledge-base': 'AI 知识库',
  'agent-framework': '智能体框架',
  'digital-human': 'AI 数字人',
  general: '全团队',
} as const;

type FormatKey = keyof typeof FORMAT_META;
type TopicKey = keyof typeof TOPIC_META;
type LevelKey = keyof typeof LEVEL_META;
type ProjectKey = keyof typeof PROJECT_META;

export async function getFieldNotes(): Promise<FieldNoteEntry[]> {
  const notes = await getCollection('fieldNotes');

  return notes.sort((left, right) => right.data.pubDate.getTime() - left.data.pubDate.getTime());
}

export function getFieldNoteHref(note: FieldNoteEntry): string {
  return `/field-notes/${note.id}/`;
}

export function getFieldNoteReadingTime(note: FieldNoteEntry): number {
  if (note.data.readTime) {
    return note.data.readTime;
  }

  const content = note.body
    .replace(/^---[\s\S]*?---/u, '')
    .replace(/`{3}[\s\S]*?`{3}/gu, ' ')
    .replace(/`[^`]*`/gu, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ');
  const words = content.split(/\s+/u).filter(Boolean).length;

  return Math.max(3, Math.ceil(words / 220));
}

export function getFieldNoteFormatMeta(note: FieldNoteEntry) {
  const key = note.data.format ?? 'tutorial';

  return FORMAT_META[key];
}

export function getFieldNoteTopicMeta(note: FieldNoteEntry) {
  const key = note.data.topic ?? 'agent';

  return TOPIC_META[key];
}

export function getFieldNoteLevelLabel(note: FieldNoteEntry): string {
  const key = (note.data.level ?? 'intermediate') as LevelKey;

  return LEVEL_META[key];
}

export function getFieldNoteProjectLabel(note: FieldNoteEntry): string {
  const key = note.data.project ?? 'general';

  return PROJECT_META[key];
}

export function getFieldNoteSummary(note: FieldNoteEntry): string {
  return note.data.summary ?? note.data.description;
}

export function getFeaturedFieldNote(notes: FieldNoteEntry[]): FieldNoteEntry {
  const visibleNotes = getVisibleFieldNotes(notes);
  const publicNotes = visibleNotes.filter((note) => getFieldNoteAccess(note) === 'public');
  const [firstPublic] = publicNotes;
  const [firstVisible] = visibleNotes;

  return publicNotes.find((note) => note.data.featured) ?? firstPublic ?? visibleNotes.find((note) => note.data.featured) ?? firstVisible;
}

export function getFormatGroups(notes: FieldNoteEntry[]) {
  const groups = new Map<FormatKey, FieldNoteEntry[]>();

  for (const note of notes) {
    const key = (note.data.format ?? 'tutorial') as FormatKey;
    const current = groups.get(key) ?? [];
    current.push(note);
    groups.set(key, current);
  }

  return [...groups.entries()]
    .map(([key, items]) => ({
      key,
      label: FORMAT_META[key].label,
      singular: FORMAT_META[key].singular,
      eyebrow: FORMAT_META[key].eyebrow,
      description: FORMAT_META[key].description,
      items,
    }))
    .sort((left, right) => right.items.length - left.items.length);
}

export function getTopicGroups(notes: FieldNoteEntry[]) {
  const groups = new Map<TopicKey, FieldNoteEntry[]>();

  for (const note of notes) {
    const key = (note.data.topic ?? 'agent') as TopicKey;
    const current = groups.get(key) ?? [];
    current.push(note);
    groups.set(key, current);
  }

  return [...groups.entries()]
    .map(([key, items]) => ({
      key,
      label: TOPIC_META[key].label,
      eyebrow: TOPIC_META[key].eyebrow,
      accent: TOPIC_META[key].accent,
      items,
    }))
    .sort((left, right) => right.items.length - left.items.length);
}

export function getProjectGroups(notes: FieldNoteEntry[]) {
  const groups = new Map<ProjectKey, number>();

  for (const note of notes) {
    const key = (note.data.project ?? 'general') as ProjectKey;
    groups.set(key, (groups.get(key) ?? 0) + 1);
  }

  return [...groups.entries()]
    .map(([key, count]) => ({
      key,
      label: PROJECT_META[key],
      count,
    }))
    .sort((left, right) => right.count - left.count);
}

export function getRelatedFieldNotes(notes: FieldNoteEntry[], current: FieldNoteEntry): FieldNoteEntry[] {
  return notes
    .filter((note) => note.id !== current.id)
    .map((note) => {
      let score = 0;

      if ((note.data.topic ?? 'agent') === (current.data.topic ?? 'agent')) {
        score += 5;
      }

      if ((note.data.format ?? 'tutorial') === (current.data.format ?? 'tutorial')) {
        score += 3;
      }

      if ((note.data.project ?? 'general') === (current.data.project ?? 'general')) {
        score += 2;
      }

      if ((note.data.level ?? 'intermediate') === (current.data.level ?? 'intermediate')) {
        score += 1;
      }

      const currentTags = new Set(current.data.tags ?? []);

      for (const tag of note.data.tags ?? []) {
        if (currentTags.has(tag)) {
          score += 1;
        }
      }

      return { note, score };
    })
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return right.note.data.pubDate.getTime() - left.note.data.pubDate.getTime();
    })
    .map((entry) => entry.note);
}

export function formatFieldNoteDate(date: Date): string {
  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export type FieldNoteEntry = CollectionEntry<'fieldNotes'>;
