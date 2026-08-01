export interface PhilosophyPrinciple {
  id: string;
  short: string;
  title: string;
  body: string;
  evidence: string;
  note: string;
  signal: string;
  accent: string;
  tint: string;
}

export const teamPhilosophyPrinciples: PhilosophyPrinciple[] = [
  {
    id: '01',
    short: '以人为本',
    title: '围绕人，而不是提示词建立系统。',
    body: '系统越有能力，体验越应该平静。AI 应当减少判断过程中的摩擦，而不是为它再增加一层神秘感。',
    evidence: '在选择模型或编写提示词之前，我们会先梳理任务相关的人、职责和可能失败的路径。',
    note: '人们离开一次交互时，应当感到更踏实，而不是更依赖看不见的机器。',
    signal: '先理解人的处境。让决策可读。先建立信任，再追求新奇。',
    accent: '#dd9c74',
    tint: 'warm',
  },
  {
    id: '02',
    short: '结构',
    title: '把可能性变成可以运作的结构。',
    body: '只有当行为、界面、知识和交付被组织成一个运行系统，而不是四个割裂的实验，想法才会真正经得起时间。',
    evidence: '我们把知识、界面、行为和交付连接成同一套工作结构，不把任何孤立实验当作产品。',
    note: '有吸引力的演示很重要，但前提是它已经能让人看见其下的系统。',
    signal: '共享运行模型。让界面连接逻辑。让交付保持连续。',
    accent: '#7ca8b7',
    tint: 'cool',
  },
  {
    id: '03',
    short: '节奏',
    title: '让反馈循环贴近实际工作。',
    body: '当反馈留在创作现场，策略、设计、AI 与工程就能更快协同。更少的交接会带来更清晰的决策，也减少无意义的复杂。',
    evidence: '策略、设计、智能体行为与工程共处在短周期评审中，让反馈回到真正能够改变系统的人手里。',
    note: '当决策与结果之间的距离足够短，小团队会拥有更强的表达力。',
    signal: '短反馈循环。共享上下文。让取舍可见。',
    accent: '#8fa86e',
    tint: 'green',
  },
  {
    id: '04',
    short: '清晰',
    title: '先交付清晰，再追求规模。',
    body: '第一个版本不需要无所不能。它需要足够连贯，让人愿意信任、能够理解，并期待下一层能力出现。',
    evidence: '第一版先验证一项关键任务、一个可信答案和一条可复盘的循环，再决定是否扩大范围。',
    note: '清晰的第一次交付，比更响亮的承诺更能建立信任。',
    signal: '可信的第一版。准确的叙事。可用的前进动力。',
    accent: '#d28a8b',
    tint: 'rose',
  },
];
