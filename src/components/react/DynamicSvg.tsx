import { useEffect, useRef } from 'react';

interface DynamicSvgProps {
  src: string;
}

export default function DynamicSvg({ src }: DynamicSvgProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;

    const loadSvg = async () => {
      try {
        const response = await fetch(src);
        const svgText = await response.text();

        if (!active || !containerRef.current) return;

        containerRef.current.innerHTML = svgText;
        const svgElement = containerRef.current.querySelector('svg');
        if (svgElement) {
          svgElement.style.backgroundColor = 'transparent';
          svgElement.style.filter = 'invert(0.93) hue-rotate(180deg)';
          svgElement.setAttribute('width', '100%');
          svgElement.setAttribute('height', 'auto');
        }
      } catch (error) {
        console.error('Error loading SVG:', error);
      }
    };

    loadSvg();
    return () => {
      active = false;
    };
  }, [src]);

  return (
    <div
      ref={containerRef}
      className="my-8 w-full overflow-x-auto rounded-lg border border-terminal-border bg-[#0e120e] p-3 sm:p-4"
    />
  );
}
