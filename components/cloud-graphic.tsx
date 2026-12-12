export function CloudGraphic() {
  return (
    <svg
      className="cloud-graphic"
      viewBox="0 0 480 350"
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="1.2" opacity=".18">
        <path
          d="M40 80H440M40 175H440M40 270H440M95 35V315M240 35V315M385 35V315"
          strokeDasharray="3 7"
        />
        <circle cx="240" cy="175" r="135" />
        <circle cx="240" cy="175" r="94" />
      </g>
      <g stroke="var(--color-accent)" strokeWidth="1.5">
        <path d="M240 184V265M195 170H95V90M285 170H385V90M95 220V265H385V220" />
        <circle cx="95" cy="90" r="5" fill="var(--color-accent)" />
        <circle cx="385" cy="90" r="5" fill="var(--color-accent)" />
        <circle cx="240" cy="265" r="5" fill="var(--color-accent)" />
      </g>
      <path
        d="M192 191C170 191 158 178 158 161C158 144 170 131 187 130C192 106 212 91 237 91C264 91 285 110 288 135C306 135 320 147 320 164C320 180 308 191 290 191Z"
        fill="var(--color-background)"
        stroke="var(--color-accent)"
        strokeWidth="2"
      />
      <path
        d="m224 145-12 12 12 12m30-24 12 12-12 12m-10-30-9 36"
        stroke="var(--color-accent)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {[65, 355].map((x) => (
        <g key={x} stroke="currentColor" strokeWidth="1.5">
          <rect
            x={x}
            y="194"
            width="60"
            height="40"
            rx="5"
            fill="var(--color-background)"
          />
          <path d={`M${x + 12} 207h26m-26 13h18`} />
          <circle
            cx={x + 48}
            cy="207"
            r="2"
            fill="var(--color-accent)"
            stroke="none"
          />
        </g>
      ))}
      <g
        fill="currentColor"
        fontSize="11"
        letterSpacing="2"
        textAnchor="middle"
        opacity=".65"
      >
        <text x="95" y="66">
          LEARN
        </text>
        <text x="385" y="66">
          BUILD
        </text>
        <text x="240" y="301">
          SHARE
        </text>
      </g>
    </svg>
  );
}
