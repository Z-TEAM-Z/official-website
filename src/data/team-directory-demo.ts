import { withBase } from '@/utils/url';

interface DirectoryDemoMember {
  capability: string;
  focus: string[];
  id: string;
  image: string;
  location: string;
  name: string;
  profile: string;
  role: string;
  status: '核心成员' | '顾问' | '合作伙伴';
}

type TeamImageKey = keyof typeof teamArtwork;
type DirectoryDemoRow = readonly [
  id: string,
  name: string,
  role: string,
  capability: string,
  status: DirectoryDemoMember['status'],
  location: string,
  image: TeamImageKey,
  focusA: string,
  focusB: string,
];

const teamArtwork = {
  haoYu: withBase('/assets/team/hao-yu.png'),
  juno: withBase('/assets/team/juno-hale.png'),
  liwenbo: withBase('/assets/team/liwenbo-color-v2.webp'),
  member01: withBase('/assets/team/member-01.svg'),
  member02: withBase('/assets/team/member-02.svg'),
  member03: withBase('/assets/team/member-03.svg'),
  member04: withBase('/assets/team/member-04.svg'),
  member05: withBase('/assets/team/member-05.svg'),
  member06: withBase('/assets/team/member-06.svg'),
  mika: withBase('/assets/team/mika-chen.png'),
  mingZe: withBase('/assets/team/ming-ze.png'),
  portrait: withBase('/assets/team/creative-director-portrait-4x5.webp'),
  rina: withBase('/assets/team/rina-ko.png'),
  sam: withBase('/assets/team/sam-color-v2.webp'),
};

const profileHref = withBase('/team-detail/');

const memberOverrides: Partial<
  Record<
    string,
    {
      capability: string;
      focus: string[];
      image: TeamImageKey;
      location: string;
      name: string;
      role: string;
    }
  >
> = {
  '03': {
    capability: '产品设计',
    focus: ['交互原型', '设计系统'],
    image: 'haoYu',
    location: '上海',
    name: 'Hao Yu',
    role: '产品体验设计师',
  },
  '06': {
    capability: '创意技术',
    focus: ['体验性能', '前端架构'],
    image: 'mingZe',
    location: '北京',
    name: 'Ming Ze',
    role: '创意技术工程师',
  },
};

const rows: DirectoryDemoRow[] = [
  ['02', 'Noah Reid', '空间界面负责人', '界面设计', '核心成员', '远程', 'sam', '空间界面', '设计系统'],
  ['03', 'Lina Park', '动态叙事', '动态系统', '核心成员', '杭州', 'member01', '叙事动效', '发布场景'],
  ['04', 'Mateo Silva', '原型工程', '工程研发', '核心成员', '上海', 'liwenbo', '原型架构', 'Astro'],
  ['05', 'Rina Ko', 'AI 产品叙事', 'AI 产品', '核心成员', '北京', 'rina', 'AI 叙事', '场景梳理'],
  ['06', 'Elias West', '沉浸式前端', '工程研发', '核心成员', '远程', 'member03', '前端动效', 'WebGL'],
  ['07', 'Juno Hale', '品牌动态', '品牌策略', '核心成员', '深圳', 'juno', '品牌动效', '叙事系统'],
  ['09', 'Mika Chen', '交付系统', '运营', '核心成员', '上海', 'mika', '交付节奏', '团队机制'],
];

export const directoryDemoMembers: DirectoryDemoMember[] = rows.map(
  ([id, name, role, capability, status, location, image, focusA, focusB]) => {
    const override = memberOverrides[id];

    return {
      capability: override?.capability ?? capability,
      focus: override?.focus ?? [focusA, focusB],
      id,
      image: teamArtwork[override?.image ?? image],
      location: override?.location ?? location,
      name: override?.name ?? name,
      profile: profileHref,
      role: override?.role ?? role,
      status,
    };
  },
);
