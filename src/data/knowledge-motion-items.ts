export interface KnowledgeMotionItem {
  id: string;
  category: 'course' | 'news';
  eyebrow: string;
  image: string;
  imageAlt: string;
  imagePosition: string;
  date: string;
  readTime: string;
  title: string;
  summary: string;
  href: string;
  accent: string;
  background: string;
  foreground: string;
}

export const knowledgeMotionItems: KnowledgeMotionItem[] = [
  {
    id: 'daily-signal',
    category: 'news',
    eyebrow: 'AI NEWS',
    image: 'assets/knowledge/daily-signal.jpg',
    imageAlt: '暖色调的手绘山谷与溪流风景',
    imagePosition: 'center',
    date: '2026.08.10',
    readTime: '4 MIN READ',
    title: '变化发生得很快，判断需要留下来。',
    summary: '模型、产品与岗位变化的每日线索。',
    href: 'https://z-team-z.github.io/ai-news/news/2026-08/ai-news-2026-08-10',
    accent: '#9aacff',
    background: '#0a0f18',
    foreground: '#f4f7fb',
  },
  {
    id: 'industry-timeline',
    category: 'news',
    eyebrow: 'FIELD WATCH',
    image: 'assets/knowledge/industry-timeline.jpg',
    imageAlt: '阳光下的现代几何建筑',
    imagePosition: 'center 58%',
    date: '2026.08.09',
    readTime: '6 MIN READ',
    title: 'AI 正在进入真实的业务流程。',
    summary: '从发布热度回到行业结构与工作方式。',
    href: 'https://z-team-z.github.io/ai-news/news/2026-08/ai-news-2026-08-09',
    accent: '#9aacff',
    background: '#0a0f18',
    foreground: '#f4f7fb',
  },
  {
    id: 'open-source-network',
    category: 'news',
    eyebrow: 'OPEN SIGNAL',
    image: 'assets/knowledge/open-source-network.jpg',
    imageAlt: '有自然折痕的白色纸张',
    imagePosition: 'center',
    date: '2026.08.08',
    readTime: '5 MIN READ',
    title: '值得关注的项目，不只是一串 Star。',
    summary: '追踪开源工具如何变成可用产品。',
    href: 'https://z-team-z.github.io/ai-news/news/2026-08/ai-news-2026-08-08',
    accent: '#9aacff',
    background: '#0a0f18',
    foreground: '#f4f7fb',
  },
  {
    id: 'api-foundation',
    category: 'course',
    eyebrow: 'AGENT COURSE',
    image: 'assets/knowledge/api-foundation.jpg',
    imageAlt: '棕绿色笔触组成的抽象风景画',
    imagePosition: 'center',
    date: 'LESSON 02.01',
    readTime: '12 MIN',
    title: '从 API 与 Prompt，建立第一条能力链。',
    summary: '流式输出、结构化结果与可靠性基础。',
    href: 'https://z-team-z.github.io/ai-news/course/02-api-prompt/2.1-%E8%BF%9C%E7%A8%8BAPI%E4%B8%8E%E6%9C%AC%E5%9C%B0%E9%83%A8%E7%BD%B2',
    accent: '#9aacff',
    background: '#0a0f18',
    foreground: '#f4f7fb',
  },
  {
    id: 'tool-memory',
    category: 'course',
    eyebrow: 'TOOLS + MCP',
    image: 'assets/knowledge/tool-memory.jpg',
    imageAlt: '山脉与夕阳组成的远景',
    imagePosition: 'center',
    date: 'LESSON 03.01',
    readTime: '15 MIN',
    title: '让 Agent 使用工具，也保留行动边界。',
    summary: 'Function Calling、ReAct 与 MCP 实践。',
    href: 'https://z-team-z.github.io/ai-news/course/03-tools-mcp/3.1-function-calling',
    accent: '#9aacff',
    background: '#0a0f18',
    foreground: '#f4f7fb',
  },
  {
    id: 'rag-agent',
    category: 'course',
    eyebrow: 'RAG + MEMORY',
    image: 'assets/knowledge/rag-agent.jpg',
    imageAlt: '带有横向折痕的棕色牛皮纸',
    imagePosition: 'center',
    date: 'LESSON 04.01',
    readTime: '18 MIN',
    title: '让回答可引用、可维护、可持续演进。',
    summary: '检索增强、向量库与长期记忆。',
    href: 'https://z-team-z.github.io/ai-news/course/04-rag-memory/4.1-rag%E8%A7%A3%E5%86%B3%E4%BB%80%E4%B9%88%E9%97%AE%E9%A2%98',
    accent: '#9aacff',
    background: '#0a0f18',
    foreground: '#f4f7fb',
  },
];
