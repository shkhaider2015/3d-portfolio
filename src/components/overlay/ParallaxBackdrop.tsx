/**
 * Decorative skyline behind Simple view. Server-rendered SVG; the layers drift
 * at different speeds through CSS scroll-driven animations (see `.parallax-*`
 * in globals.css), so there is no client JS and no re-render while scrolling.
 */

const W = 1440;

/** Small seeded PRNG so the server always draws the same skyline. */
function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Building = { x: number; w: number; h: number; tank: boolean; antenna: boolean };

function skyline(seed: number, width: number, minH: number, maxH: number, minW: number, maxW: number): Building[] {
  const r = rng(seed);
  const out: Building[] = [];
  let x = -20;
  while (x < width + 20) {
    const w = minW + r() * (maxW - minW);
    out.push({ x, w, h: minH + r() * (maxH - minH), tank: r() < 0.35, antenna: r() < 0.15 });
    x += w + r() * 6;
  }
  return out;
}

function Layer({ seed, width, height, minH, maxH, minW, maxW, fill, windows }: {
  seed: number; width: number; height: number; minH: number; maxH: number; minW: number; maxW: number; fill: string; windows?: boolean;
}) {
  const r = rng(seed * 7);
  const buildings = skyline(seed, width, minH, maxH, minW, maxW);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="xMinYMax slice" className="block h-full w-full">
      <g fill={fill}>
        {buildings.map((b, i) => {
          const top = height - b.h;
          return (
            <g key={i}>
              <rect x={b.x} y={top} width={b.w} height={b.h + 1} />
              {b.tank ? <rect x={b.x + b.w * 0.25} y={top - 8} width={10} height={8} /> : null}
              {b.antenna ? <rect x={b.x + b.w * 0.6} y={top - 22} width={2} height={22} /> : null}
            </g>
          );
        })}
      </g>
      {windows ? (
        <g fill="#ffd166" opacity={0.35}>
          {buildings.flatMap((b, i) => {
            const cols = Math.max(1, Math.floor((b.w - 8) / 12));
            const rows = Math.floor((b.h - 14) / 16);
            const lit = [];
            for (let row = 0; row < rows; row++)
              for (let c = 0; c < cols; c++)
                if (r() < 0.18)
                  lit.push(<rect key={`${i}-${row}-${c}`} x={b.x + 6 + c * 12} y={height - b.h + 10 + row * 16} width={5} height={7} />);
            return lit;
          })}
        </g>
      ) : null}
    </svg>
  );
}

function Stars() {
  const r = rng(11);
  return (
    <svg viewBox={`0 0 ${W} 600`} preserveAspectRatio="xMidYMin slice" className="block h-full w-full">
      <g fill="#f5efe6">
        {Array.from({ length: 70 }, (_, i) => (
          <circle key={i} cx={r() * W} cy={r() * 560} r={0.6 + r() * 1.2} opacity={0.15 + r() * 0.45} />
        ))}
      </g>
    </svg>
  );
}

export function ParallaxBackdrop() {
  return (
    <div aria-hidden="true" className="parallax-scene pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="parallax-stars absolute inset-x-0 top-0 h-[70vh]">
        <Stars />
      </div>
      <div className="parallax-glow absolute right-[8%] top-[14vh] h-64 w-64 rounded-full bg-sand/25 blur-3xl sm:h-96 sm:w-96" />
      <div className="parallax-moon absolute right-[16%] top-[20vh] h-16 w-16 rounded-full bg-rickshaw-light/70 shadow-[0_0_60px_10px_rgba(255,209,102,0.25)]" />
      {/*
        Skyline layers are wider than the screen and slide left as you scroll, like riding past
        the city; the near row slides further. Solid ground below the viewport (-bottom-50) lets
        them rise without a gap.
      */}
      <div className="parallax-far absolute left-0 -bottom-50 flex w-[140%] flex-col">
        <div className="h-[42vh]">
          <Layer seed={3} width={W * 1.4} height={340} minH={90} maxH={300} minW={50} maxW={130} fill="#15172d" />
        </div>
        <div className="h-50 bg-[#15172d]" />
      </div>
      <div className="parallax-near absolute left-0 -bottom-50 flex w-[200%] flex-col">
        <div className="h-[26vh]">
          <Layer seed={5} width={W * 2} height={220} minH={50} maxH={190} minW={60} maxW={150} fill="#1b1d3a" windows />
        </div>
        <div className="h-50 bg-[#1b1d3a]" />
      </div>
    </div>
  );
}
