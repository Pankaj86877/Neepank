const palette = [
  ["#65eeff", "#4263ff"],
  ["#ffa4ec", "#a246ff"],
  ["#76ffff", "#0395cd"],
  ["#ffe695", "#ff732e"],
  ["#c2a5ff", "#6750ff"],
  ["#70ffca", "#009d89"],
  ["#ffacbb", "#fb3879"],
  ["#9fdcff", "#4674ff"],
  ["#fff594", "#f79923"],
  ["#e09eff", "#8b5cf6"],
  ["#ff92e0", "#c026d3"],
];
export function toolColor(id: number) {
  return palette[id][0];
}
function Signal({ heights, step = 8 }: { heights: number[]; step?: number }) {
  return (
    <g strokeWidth={step * 0.64}>
      {heights.map((h, i) => (
        <path
          key={i}
          className="signalBar"
          style={{ animationDelay: `-${(i * 1.73) % 2}s` }}
          d={`M${i * step} ${-h / 2}v${h}`}
        />
      ))}
    </g>
  );
}
export function ToolArt({ id }: { id: number }) {
  const [high, low] = palette[id],
    paint = `url(#paint${id})`;
  const bright = "#fffaff",
    ink = "#201737";
  return (
    <svg
      className="toolArt"
      viewBox="0 0 140 100"
      aria-hidden="true"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="3"
    >
      <defs>
        <linearGradient id={`paint${id}`} x2="0.4" y2="1">
          <stop stopColor="white" />
          <stop offset=".22" stopColor={high} />
          <stop offset="1" stopColor={low} />
        </linearGradient>
      </defs>
      {id === 0 && (
        <>
          <g transform="rotate(-10 49 50)">
            <rect
              x="19"
              y="17"
              width="50"
              height="63"
              rx="9"
              fill={paint}
              stroke={high}
              strokeWidth="1.5"
            />
            <g transform="translate(28 48)" stroke={ink}>
              <Signal heights={[6, 16, 30, 14, 7]} />
            </g>
          </g>
          <g transform="rotate(9 94 50)">
            <rect
              x="72"
              y="21"
              width="49"
              height="63"
              rx="9"
              fill="#7661ef"
              stroke="#cfc6ff"
              strokeWidth="2"
            />
            <path d="M92 59V41l17-5v19" stroke={bright} strokeWidth="5" />
            <g fill={bright}>
              <ellipse cx="87" cy="60" rx="7" ry="5" />
              <ellipse cx="104" cy="56" rx="7" ry="5" />
            </g>
          </g>
          <g className="slideArt">
            <circle cx="69" cy="51" r="18" fill={ink} stroke={high} />
            <path d="M59 47h19l-5-5M79 55H60l5 5" stroke="white" />
          </g>
        </>
      )}
      {id === 1 && (
        <>
          <path
            d="M43 47a24 24 0 0 0 48 0M67 71v13m-15 0h30"
            stroke={paint}
            strokeWidth="6"
          />
          <rect
            x="51"
            y="12"
            width="32"
            height="50"
            rx="16"
            fill={paint}
            stroke={high}
            strokeWidth="1.5"
          />
          <path d="M53 30h8m-8 8h8m-8 8h8m12-16h8m-8 8h8m-8 8h8" stroke={ink} />
          <path
            className="starArt"
            fill="white"
            d="M103 8Q104 23 118 25Q104 26 103 42Q101 26 88 25Q101 23 103 8M32 39Q31 29 22 28Q31 27 32 17Q33 27 42 28Q33 29 32 39"
          />
        </>
      )}
      {id === 2 &&
        [29, 59, 39, 66, 31].map((y, i) => (
          <g key={i} transform={`translate(${26 + i * 22} 0)`}>
            <path d="M0 19V81" stroke={high} strokeWidth="6" />
            <g className="slideArt" style={{ animationDelay: `-${i * 0.7}s` }}>
              <rect
                x="-9"
                y={y - 7}
                width="18"
                height="14"
                rx="5"
                stroke={high}
                fill={ink}
              />
              <path d={`M-4 ${y}h8`} stroke="white" />
            </g>
          </g>
        ))}
      {id === 3 && (
        <>
          <g transform="translate(20 50)" stroke={high}>
            <Signal
              heights={[5, 16, 9, 22, 42, 24, 50, 28, 12, 31, 19, 9, 16, 6]}
              step={7.7}
            />
          </g>
          <path
            d="M41 18H31v64h10m58-64h10v64H99"
            stroke={paint}
            strokeWidth="6"
          />
          <path className="slideArt" stroke="white" d="M70 14v72" />
          <path fill="white" d="M63 11h14l-7 11Z" />
        </>
      )}
      {id === 4 && (
        <>
          <circle
            cx="70"
            cy="51"
            r="37"
            fill={ink}
            stroke={paint}
            strokeWidth="6"
          />
          <path
            d="M47 68a29 29 0 1 1 46 0"
            stroke={high}
            strokeWidth="5"
            strokeDasharray="2 7"
          />
          <g className="needleArt">
            <path d="M65 55L88 30 75 59Z" fill={bright} />
            <circle cx="70" cy="55" r="7" fill={paint} />
          </g>
          <path d="M62 74h16" stroke={high} />
        </>
      )}
      {id === 5 &&
        ["#b79aff", "#ff91cb", "#62eaff", high].map((color, i) => (
          <g key={i} transform={`translate(23 ${20 + i * 20})`} stroke={color}>
            <rect x="-6" y="-6" width="12" height="12" rx="3" fill={color} />
            <g transform="translate(17 0)">
              <Signal
                heights={Array.from(
                  { length: 14 },
                  (_, j) => 3 + Math.abs(Math.sin(i * 3.8 + j * 0.93)) * 9,
                )}
                step={6}
              />
            </g>
          </g>
        ))}
      {id === 6 && (
        <>
          <rect
            x="20"
            y="19"
            width="88"
            height="61"
            rx="10"
            fill={paint}
            stroke={high}
            strokeWidth="2"
          />
          <path
            d="M27 27h74M27 72h74"
            stroke={ink}
            strokeDasharray="4 8"
            strokeWidth="5"
          />
          <path d="M53 35l26 15-26 15Z" fill="white" stroke="white" />
          <g className="slideArt">
            <circle cx="101" cy="64" r="22" fill={ink} stroke={high} />
            <path d="M103 71V51l10 4" stroke="white" strokeWidth="4" />
            <ellipse cx="98" cy="72" rx="7" ry="5" fill="white" />
          </g>
        </>
      )}
      {id === 7 && (
        <>
          <path
            d="M70 10Q86 21 105 22Q108 70 70 89Q32 70 35 22Q54 21 70 10Z"
            stroke={paint}
            strokeWidth="5"
            fill={ink}
          />
          <g transform="translate(46 47)" stroke={high}>
            <Signal heights={[5, 15, 30, 16, 23, 11, 5]} />
          </g>
          <path
            className="starArt"
            d="M16 34l10 9-10 8 11 8m97-25-10 9 10 8-11 8"
            stroke={high}
          />
        </>
      )}
      {id === 8 && (
        <>
          <g transform="translate(30 50)" stroke={high}>
            <Signal heights={[10, 23, 34, 38, 39, 35, 27, 38, 35, 19, 8]} />
          </g>
          <path d="M22 22h96M22 78h96" stroke={paint} strokeWidth="5" />
          <path fill="white" d="M63 5h14l-7 11ZM63 95h14l-7-11Z" />
        </>
      )}
      {id === 10 && (
        <>
          <path d="M52 67V25l42-8v40" stroke={paint} strokeWidth="5.5" />
          <ellipse cx="44" cy="68" rx="11" ry="8" fill={high} />
          <ellipse cx="86" cy="58" rx="11" ry="8" fill={paint} />
          <path className="slideArt" d="M113 24l7-8 7 8M120 16v28" stroke="white" strokeWidth="3.5" />
          <path className="slideArt" d="M18 68l7 8 7-8M25 76V48" stroke={high} strokeWidth="3.5" />
        </>
      )}
    </svg>
  );
}
