import type { KnowledgeMotionItem } from '@/data/knowledge-motion-items';

const TEXTURE_WIDTH = 1200;
const TEXTURE_HEIGHT = 760;

const roundedRect = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) => {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
};

const wrapText = (context: CanvasRenderingContext2D, text: string, maxWidth: number) => {
  const lines: string[] = [];
  let line = '';

  for (const character of Array.from(text)) {
    const next = `${line}${character}`;
    if (line && context.measureText(next).width > maxWidth) {
      lines.push(line);
      line = character;
    } else {
      line = next;
    }
  }

  if (line) {
    lines.push(line);
  }

  return lines;
};

const drawSignal = (context: CanvasRenderingContext2D, item: KnowledgeMotionItem) => {
  context.strokeStyle = item.accent;
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(108, 286);
  context.lineTo(224, 286);
  context.lineTo(264, 220);
  context.lineTo(318, 344);
  context.lineTo(370, 252);
  context.lineTo(442, 286);
  context.lineTo(582, 286);
  context.stroke();
  context.lineWidth = 1;
  context.globalAlpha = 0.38;
  for (let index = 0; index < 7; index += 1) {
    const x = 112 + index * 76;
    context.beginPath();
    context.moveTo(x, 160);
    context.lineTo(x, 416);
    context.stroke();
  }
  context.globalAlpha = 1;
};

const drawTimeline = (context: CanvasRenderingContext2D, item: KnowledgeMotionItem) => {
  context.strokeStyle = item.accent;
  context.lineWidth = 2;
  context.globalAlpha = 0.6;
  context.beginPath();
  context.moveTo(120, 356);
  context.lineTo(1030, 356);
  context.stroke();
  context.globalAlpha = 1;
  [178, 316, 526, 736, 930].forEach((x, index) => {
    const height = 50 + index * 32;
    context.fillStyle = index === 3 ? item.accent : `${item.accent}99`;
    context.fillRect(x, 356 - height, 28, height);
    context.beginPath();
    context.arc(x + 14, 356 - height, 8, 0, Math.PI * 2);
    context.fill();
  });
  context.font = '600 21px "ZTEAM Home Sans"';
  context.fillStyle = item.foreground;
  context.fillText('SIGNAL / STRUCTURE / WORK', 120, 435);
};

const drawNetwork = (context: CanvasRenderingContext2D, item: KnowledgeMotionItem) => {
  const nodes = [
    [170, 324],
    [340, 226],
    [510, 350],
    [704, 228],
    [884, 342],
    [1024, 208],
  ];
  context.strokeStyle = `${item.accent}99`;
  context.lineWidth = 2;
  nodes.slice(0, -1).forEach((node, index) => {
    const next = nodes[index + 1];
    context.beginPath();
    context.moveTo(node[0], node[1]);
    context.lineTo(next[0], next[1]);
    context.stroke();
  });
  nodes.forEach((node, index) => {
    context.fillStyle = index === 2 ? item.accent : item.foreground;
    context.beginPath();
    context.arc(node[0], node[1], index === 2 ? 26 : 12, 0, Math.PI * 2);
    context.fill();
  });
  context.strokeStyle = item.accent;
  context.setLineDash([10, 10]);
  context.beginPath();
  context.arc(510, 300, 156, -0.65, Math.PI * 1.65);
  context.stroke();
  context.setLineDash([]);
};

const drawCode = (context: CanvasRenderingContext2D, item: KnowledgeMotionItem) => {
  context.font = '500 23px "ZTEAM Home Sans"';
  context.fillStyle = item.accent;
  const lines = [
    'const agent = createAgent({',
    '  model: "reasoning",',
    '  tools: [search, memory],',
    '  observe: true',
    '});',
  ];
  lines.forEach((line, index) => context.fillText(line, 120, 188 + index * 42));
  context.strokeStyle = `${item.accent}66`;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(700, 140);
  context.lineTo(1024, 140);
  context.lineTo(1024, 424);
  context.lineTo(700, 424);
  context.closePath();
  context.stroke();
  context.fillStyle = item.foreground;
  context.font = '700 74px "ZTEAM Home Serif"';
  context.fillText('01', 762, 286);
  context.font = '500 19px "ZTEAM Home Sans"';
  context.fillText('BUILD / TEST / SHIP', 748, 360);
};

const drawMemory = (context: CanvasRenderingContext2D, item: KnowledgeMotionItem) => {
  context.strokeStyle = item.accent;
  context.lineWidth = 3;
  for (let index = 0; index < 4; index += 1) {
    const y = 174 + index * 63;
    context.strokeRect(122 + index * 34, y, 520 - index * 68, 38);
  }
  context.fillStyle = item.accent;
  context.fillRect(770, 166, 252, 20);
  context.fillRect(770, 214, 174, 20);
  context.fillRect(770, 262, 218, 20);
  context.globalAlpha = 0.38;
  context.fillRect(770, 310, 120, 20);
  context.globalAlpha = 1;
  context.font = '600 19px "ZTEAM Home Sans"';
  context.fillStyle = item.foreground;
  context.fillText('CONTEXT / RETRIEVAL / MEMORY', 122, 480);
};

const drawAgent = (context: CanvasRenderingContext2D, item: KnowledgeMotionItem) => {
  context.strokeStyle = `${item.accent}88`;
  context.lineWidth = 2;
  [1, 2, 3].forEach((scale) => context.strokeRect(580 - scale * 72, 304 - scale * 38, scale * 144, scale * 76));
  context.fillStyle = item.accent;
  context.beginPath();
  context.arc(580, 304, 30, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = item.foreground;
  context.font = '700 25px "ZTEAM Home Sans"';
  context.fillText('AGENT LOOP', 92, 194);
  context.font = '500 18px "ZTEAM Home Sans"';
  context.fillText('PLAN  →  ACT  →  OBSERVE  →  LEARN', 92, 458);
};

const drawVisual = (context: CanvasRenderingContext2D, item: KnowledgeMotionItem) => {
  switch (item.visual) {
    case 'signal':
      drawSignal(context, item);
      break;
    case 'timeline':
      drawTimeline(context, item);
      break;
    case 'network':
      drawNetwork(context, item);
      break;
    case 'code':
      drawCode(context, item);
      break;
    case 'memory':
      drawMemory(context, item);
      break;
    case 'agent':
      drawAgent(context, item);
      break;
    default:
      break;
  }
};

export const createCardTexture = (item: KnowledgeMotionItem, index: number): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = TEXTURE_WIDTH;
  canvas.height = TEXTURE_HEIGHT;
  const context = canvas.getContext('2d');

  if (!context) {
    return canvas;
  }

  context.fillStyle = item.background;
  context.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT);
  context.save();
  roundedRect(context, 2, 2, TEXTURE_WIDTH - 4, TEXTURE_HEIGHT - 4, 30);
  context.clip();

  context.globalAlpha = 0.15;
  for (let dot = 0; dot < 72; dot += 1) {
    const x = (dot * 173 + index * 67) % TEXTURE_WIDTH;
    const y = (dot * 91 + index * 43) % TEXTURE_HEIGHT;
    context.fillStyle = item.accent;
    context.fillRect(x, y, dot % 4 === 0 ? 4 : 2, dot % 4 === 0 ? 4 : 2);
  }
  context.globalAlpha = 1;

  context.font = '700 21px "ZTEAM Home Sans"';
  context.fillStyle = item.accent;
  context.fillText(item.eyebrow, 76, 76);
  context.font = '600 19px "ZTEAM Home Sans"';
  context.fillStyle = item.foreground;
  context.fillText(String(index + 1).padStart(2, '0'), 1060, 76);

  drawVisual(context, item);

  context.font = '700 48px "ZTEAM Home Serif"';
  context.fillStyle = item.foreground;
  const titleLines = wrapText(context, item.title, 1010);
  titleLines.slice(0, 2).forEach((line, lineIndex) => context.fillText(line, 76, 578 + lineIndex * 58));
  context.font = '500 22px "ZTEAM Home Sans"';
  context.globalAlpha = 0.72;
  context.fillText(item.summary, 76, 704);
  context.globalAlpha = 1;

  context.restore();
  return canvas;
};
