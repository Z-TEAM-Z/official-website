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
  liwenbo: withBase('/assets/team/liwenbo-color-v2.webp'),
  member01: withBase('/assets/team/member-01.svg'),
  member02: withBase('/assets/team/member-02.svg'),
  member03: withBase('/assets/team/member-03.svg'),
  member04: withBase('/assets/team/member-04.svg'),
  member05: withBase('/assets/team/member-05.svg'),
  member06: withBase('/assets/team/member-06.svg'),
  portrait: withBase('/assets/team/creative-director-portrait-4x5.webp'),
  sam: withBase('/assets/team/sam-color-v2.webp'),
};

const profileHref = withBase('/team-directory-demo/');

const rows: DirectoryDemoRow[] = [
  ['01', 'Aya Mori', '创意方向', 'AI 产品', '核心成员', '上海', 'portrait', '智能体工作流', '模型行为'],
  ['02', 'Noah Reid', '空间界面负责人', '界面设计', '核心成员', '远程', 'sam', '空间界面', '设计系统'],
  ['03', 'Lina Park', '动态叙事', '动态系统', '核心成员', '杭州', 'member01', '叙事动效', '发布场景'],
  ['04', 'Mateo Silva', '原型工程', '工程研发', '核心成员', '上海', 'liwenbo', '原型架构', 'Astro'],
  ['05', 'Rina Ko', 'AI 产品叙事', 'AI 产品', '核心成员', '北京', 'member02', 'AI 叙事', '场景梳理'],
  ['06', 'Elias West', '沉浸式前端', '工程研发', '核心成员', '远程', 'member03', '前端动效', 'WebGL'],
  ['07', 'Juno Hale', '品牌动态', '品牌策略', '核心成员', '深圳', 'member04', '品牌动效', '叙事系统'],
  ['08', 'Kai Nolan', '知识工作流设计师', '知识系统', '核心成员', '杭州', 'member05', '语雀工作流', '内容记忆'],
  ['09', 'Mika Chen', '交付系统', '运营', '核心成员', '上海', 'member06', '交付节奏', '团队机制'],
  ['10', 'Tao Lin', '知识运营', '知识系统', '核心成员', '远程', 'member01', '研究档案', '编辑质检'],
  ['11', 'Iris Vale', '系统工程师', '工程研发', '核心成员', '北京', 'member02', '可靠性', 'API 集成'],
  ['12', 'Sam River', '研究综合', '品牌策略', '顾问', '上海', 'member03', '研究综合', '定位策略'],
  ['13', 'Nora Qin', 'AI 评估负责人', 'AI 产品', '顾问', '远程', 'member04', '评估', '工作流策略'],
  ['14', 'Owen Shaw', '产品界面设计师', '界面设计', '核心成员', '杭州', 'member05', '产品界面', '交互规则'],
  ['15', 'Sana Voss', '动态系统设计师', '动态系统', '合作伙伴', '上海', 'member06', 'GSAP', '滚动编排'],
  ['16', 'Aria Sun', '项目运营', '运营', '核心成员', '深圳', 'member01', '客户交接', '项目节奏'],
  ['17', 'Ben Cho', '自动化工程师', '工程研发', '合作伙伴', '远程', 'member02', '数据采集', '自动化'],
  ['18', 'Clara Min', '提示词系统设计师', 'AI 产品', '核心成员', '北京', 'member03', '提示词系统', 'AI 用户体验'],
  ['19', 'Dane Yu', '编辑策略师', '品牌策略', '合作伙伴', '上海', 'member04', '品牌叙事', '案例研究'],
  ['20', 'Etta Rao', '内容系统架构师', '知识系统', '顾问', '杭州', 'member05', '分类体系', '信息检索'],
  ['21', 'Felix North', '设计系统负责人', '界面设计', '核心成员', '远程', 'member06', '设计令牌', '无障碍'],
  ['22', 'Gina Wu', '人员运营', '运营', '核心成员', '上海', 'member01', '人员系统', '团队融入'],
  ['23', 'Hugo Ren', '互动叙事负责人', '动态系统', '合作伙伴', '深圳', 'member02', '原型影片', '互动叙事'],
  ['24', 'Ivy Song', '出版工程师', '工程研发', '核心成员', '杭州', 'member03', '内容集合', '静态发布'],
  ['25', 'Jon Bell', '智能体产品策略师', 'AI 产品', '顾问', '远程', 'member04', '智能体记忆', '产品策略'],
  ['26', 'Kira Song', '品牌识别系统', '品牌策略', '核心成员', '北京', 'member05', '品牌识别系统', '发布语言'],
  ['27', 'Leo Park', '文档设计师', '知识系统', '合作伙伴', '上海', 'member06', '文档设计', 'Field Notes'],
  ['28', 'Maya Finch', '编辑式界面设计师', '界面设计', '核心成员', '远程', 'member01', '信息编排', '编辑式界面'],
  ['29', 'Nico Tan', '工作室运营', '运营', '核心成员', '杭州', 'member02', '财务运营', '供应商节奏'],
  ['30', 'Orla King', '前端性能', '工程研发', '顾问', '上海', 'member03', '性能', '渲染'],
  ['31', 'Paz Liu', '生成式动态设计师', '动态系统', '合作伙伴', '北京', 'member04', '生成式视觉', '交互研究'],
  ['32', 'Quinn Zhao', 'AI 产品研究员', 'AI 产品', '核心成员', '深圳', 'member05', '产品研究', '用户研究'],
];

export const directoryDemoMembers: DirectoryDemoMember[] = rows.map(
  ([id, name, role, capability, status, location, image, focusA, focusB]) => ({
    capability,
    focus: [focusA, focusB],
    id,
    image: teamArtwork[image],
    location,
    name,
    profile: profileHref,
    role,
    status,
  }),
);
