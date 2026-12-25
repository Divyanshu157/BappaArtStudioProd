function Walker({
  x,
  color,
  drum = false,
  flag = false,
}: {
  x: number;
  color: string;
  drum?: boolean;
  flag?: boolean;
}) {
  return (
    <g transform={`translate(${x} 8)`}>
      <g className="parade-stride">
        <path
          d="M6 15L6 20L4 25H7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
      </g>
      <g className="parade-stride alternate">
        <path
          d="M7 15L9 20L10 25H13"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
        />
      </g>
      <g className="parade-sway">
        {flag && (
          <>
            <path d="M13 24L11 -5" stroke="currentColor" strokeWidth="1.2" />
            <path
              fill="var(--sindoor)"
              d="M11-5Q6-7 2-5T-5-5L-2-2L-5 1Q-1 2 4 0T11 1Z"
            />
            <circle cx="11" cy="-6" r="1.2" fill="var(--sun)" />
          </>
        )}
        <path d="M5 4H10L11 6L10 8H8V10H5Z" />
        <path fill={color} d="M3 5Q1 2 5 1Q10-2 12 4L6 5L3 9Z" />
        <path d="M4 4L10 2" stroke="var(--sun)" fill="none" />
        <path d="M4 8H8L10 14L12 19L1 18L4 13Z" fill={color} />
        <path d="M3 14H10" stroke="var(--sun)" strokeWidth="1.4" />
        <path
          d="M7 10L10 13L13 10"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
        />
        {drum && (
          <g transform="rotate(-13 11 15)">
            <rect
              x="6"
              y="12"
              width="11"
              height="7"
              rx="2"
              fill="var(--sun)"
              stroke="currentColor"
            />
            <path
              d="M7 13L10 18L12 13L15 18"
              stroke="var(--sindoor)"
              fill="none"
            />
          </g>
        )}
      </g>
    </g>
  );
}
function Caravan() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 187 35"
      fill="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Walker x={3} color="var(--sindoor)" />
      <g transform="translate(27 0)">
        {[6, 11, 26, 31].map((x, i) => (
          <g key={x} transform={`translate(${x} 20)`}>
            <path
              className={
                'parade-stride ' + (i === 0 || i === 3 ? 'alternate' : '')
              }
              d="M0 0L1 6L0 13H3"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            />
          </g>
        ))}
        <g className="parade-sway">
          <path d="M2 17Q3 12 9 12Q15 1 21 9Q25 14 31 13Q36 13 38 5Q38 0 43 2L49 5Q49 8 44 7L41 6Q39 22 31 23Q26 25 22 21H13Q6 26 3 20Z" />
          <path
            d="M40 4L38 0L43 3M4 15Q-1 18 0 23"
            stroke="currentColor"
            strokeWidth="1.4"
            fill="none"
          />
          <path fill="var(--sindoor)" d="M8 12L15 8L26 12L24 19H9Z" />
          <path
            d="M10 13L17 16L25 13M9 18H24M37 8L41 10"
            fill="none"
            stroke="var(--sun)"
            strokeWidth="1.4"
          />
          <path
            d="M12 19V21M17 19V22M22 19V21"
            stroke="var(--sindoor)"
            strokeWidth="1.6"
          />
          <circle cx="43" cy="4" r=".9" fill="var(--paper)" />
        </g>
      </g>
      <Walker x={84} color="var(--teal)" drum />
      <g transform="translate(110 0)">
        {[6, 13, 29, 36].map((x, i) => (
          <g key={x} transform={`translate(${x} 21)`}>
            <path
              className={
                'parade-stride ' + (i === 0 || i === 3 ? 'alternate' : '')
              }
              d="M-3 0H3L2.5 10Q5 11 4 13H-3Z"
            />
          </g>
        ))}
        <g className="parade-sway">
          <path d="M2 19Q0 8 10 6Q17 3 30 6L36 9Q44 3 49 10Q52 13 51 21Q51 29 55 25L56 22L58 23Q58 31 52 31Q47 31 46 20Q44 24 39 22L36 25Q26 22 15 25Q1 28 2 19Z" />
          <path
            d="M5 10Q-2 13 0 26"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M8 7Q20 3 33 7L32 19L20 23L8 19Z"
            fill="var(--sindoor)"
            stroke="var(--sun)"
            strokeWidth="1.3"
          />
          <path
            d="M11 9H30V16L20 20L11 16Z"
            fill="var(--teal)"
            stroke="var(--sun)"
          />
          <path d="M15 7V5Q20-3 26 5V7Z" fill="var(--sun)" />
          <path d="M20 10L25 14L20 18L16 14Z" fill="var(--sun)" />
          <path
            d="M34 11Q47 4 41 18Q36 23 34 11Z"
            fill="var(--teal)"
            stroke="var(--sun)"
          />
          <path
            d="M41 7Q49 5 51 14L48 13Z"
            fill="var(--sindoor)"
            stroke="var(--sun)"
          />
          <circle cx="46" cy="14" r="1" fill="var(--paper)" />
          <path d="M44 18Q48 20 54 16Q50 22 44 20Z" fill="#fff2d5" />
        </g>
      </g>
      <Walker x={171} color="var(--sindoor)" flag />
    </svg>
  );
}
export default function Procession() {
  return (
    <div className="parade" aria-hidden="true">
      <div className="parade-road">
        <div className="parade-track">
          <Caravan />
          <Caravan />
        </div>
      </div>
    </div>
  );
}
