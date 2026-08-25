import { useEffect, useRef } from 'react';
import { asciify } from '@/libs/asciify-engine';

interface AsciiImageProps {
  src: string;
}

export function AsciiImage({ src }: AsciiImageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const cleanup = asciify(src, canvas, {
      options: {
        fontSize: 9,
        lineHeight: 9,
        brightness: -0.05,
        contrast: 0.8,
        invert: false,
        colorMode: 'full',
        hoverStrength: 0.8,
        hoverRadius: 0.18,
        hoverEffect: 'glitchText',
        hoverColor: '#9aacff',
      },
    });

    return typeof cleanup === 'function' ? cleanup : undefined;
  }, [src]);

  return (
    <canvas
      ref={canvasRef}
      className="ascii-image-canvas"
      aria-label="ASCII 数字人动态效果"
      style={{ display: 'block', width: '100%', height: 'auto' }}
    />
  );
}
