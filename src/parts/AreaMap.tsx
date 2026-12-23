/** A drawn map. The town is made up, so there's no real one to show. */
export function AreaMap() {
  return (
    <svg viewBox="0 0 350 190" className="w-full rounded-2xl" role="img" aria-label="Map with the home west of Juniper Creek, near the lake">
      <rect width="350" height="190" className="fill-primary/10" />
      <path d="M0 40C50 20 90 62 78 104S40 160 0 150Z" className="fill-primary/15" />
      <path d="M232 0C222 34 262 52 300 42S338 14 334 0Z" fill="#c3dcec" />
      <path d="M268 46C250 84 286 112 262 144S248 176 254 190" fill="none" stroke="#c3dcec" strokeWidth="5" />
      <g fill="none" stroke="#fff" strokeLinecap="round">
        <path d="M-5 128C70 112 120 150 200 126S300 92 355 104" strokeWidth="9" />
        <path d="M212 122C204 80 190 50 198 -5M296 101C300 130 292 160 298 195" strokeWidth="5" />
        <path d="M118 134C112 112 120 96 132 84" strokeWidth="3" strokeDasharray="1 6" />
      </g>
      <circle cx="132" cy="78" r="30" className="fill-primary/20" />
      <circle cx="132" cy="78" r="8" className="fill-primary" stroke="#fff" strokeWidth="3" />
      <g className="fill-foreground font-sans" fontSize="13">
        <text x="338" y="84" textAnchor="end" fontWeight="600" stroke="#eff0e7" strokeWidth="4" paintOrder="stroke">Juniper Creek</text>
        <text x="256" y="22" fontSize="12">Bell Lake</text>
      </g>
    </svg>
  )
}
