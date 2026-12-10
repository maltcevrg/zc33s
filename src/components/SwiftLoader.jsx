/**
 * Swift Sport Tuning loader — часы со стрелкой (анимационный лоудер).
 * Используется как fallback при ленивой загрузке страниц и как
 * экран «загрузки» для внутренних переходов.
 * SVG взят из swift-loader.html.
 */
export default function SwiftLoader({ label = 'SWIFT SPORT TUNING' }) {
  return (
    <div className="swift-loader" role="status" aria-live="polite">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 300 300"
        role="img"
        aria-label="Загрузка"
      >
        <style>{`
          .needle{transform-origin:150px 150px;animation:rev 2.2s infinite cubic-bezier(.35,.05,.35,1)}
          .ring{animation:glow 2.2s infinite}
          @keyframes rev{0%,100%{transform:rotate(0deg)}12%{transform:rotate(28deg)}58%{transform:rotate(253deg)}64%{transform:rotate(247deg)}69%{transform:rotate(257deg)}80%{transform:rotate(105deg)}92%{transform:rotate(28deg)}}
          @keyframes glow{0%,100%{opacity:.85}58%,69%{opacity:1;filter:drop-shadow(0 0 5px #ef3434)}}
          @media(prefers-reduced-motion:reduce){.needle,.ring{animation:none}}
        `}</style>
        <defs>
          <radialGradient id="face">
            <stop offset="0" stopColor="#202123" />
            <stop offset=".7" stopColor="#29292b" />
            <stop offset="1" stopColor="#484044" />
          </radialGradient>
          <linearGradient id="metal" x2="1" y2="1">
            <stop stopColor="#777" />
            <stop offset=".5" stopColor="#28292b" />
            <stop offset="1" stopColor="#888" />
          </linearGradient>
        </defs>
        <circle cx="150" cy="150" r="144" fill="#17181a" stroke="url(#metal)" strokeWidth="4" />
        <circle cx="150" cy="150" r="135" fill="url(#face)" stroke="#626265" strokeWidth="6" />
        <circle className="ring" cx="150" cy="150" r="139" fill="none" stroke="#e23a38" strokeWidth="3" />
        <circle cx="150" cy="150" r="82" fill="#1e2021" />

        <path d="M150.00 271.00L150.00 283.00" stroke="#e0e0e0" strokeWidth="2.8" />
        <text x="150.00" y="263.00" fill="#f0f0f0" fontSize="23" fontFamily="Arial,sans-serif" textAnchor="middle">0</text>
        <path d="M142.41 278.78L142.17 282.77" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M134.84 278.11L134.37 282.08" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M127.32 276.99L126.62 280.93" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M119.89 275.44L118.95 279.33" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M113.71 269.62L111.39 277.27" stroke="#e0e0e0" strokeWidth="1.7" />
        <path d="M105.35 271.03L103.97 274.78" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M98.30 268.19L96.70 271.85" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M91.44 264.94L89.62 268.50" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M84.77 261.29L82.75 264.74" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M82.78 250.61L76.11 260.59" stroke="#e0e0e0" strokeWidth="2.8" />
        <text x="91.11" y="245.14" fill="#f0f0f0" fontSize="23" fontFamily="Arial,sans-serif" textAnchor="middle">1</text>
        <path d="M72.14 252.85L69.73 256.04" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M66.22 248.09L63.62 251.13" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M60.59 242.99L57.82 245.87" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M55.27 237.57L52.34 240.28" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M53.37 229.30L47.19 234.37" stroke="#e0e0e0" strokeWidth="1.7" />
        <path d="M45.64 225.82L42.40 228.18" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M41.35 219.55L37.99 221.71" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M37.45 213.03L33.96 214.99" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M33.93 206.30L30.33 208.04" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M38.21 196.30L27.12 200.90" stroke="#e0e0e0" strokeWidth="2.8" />
        <text x="52.07" y="197.56" fill="#f0f0f0" fontSize="23" fontFamily="Arial,sans-serif" textAnchor="middle">2</text>
        <path d="M28.12 192.26L24.34 193.57" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M25.84 185.02L21.99 186.10" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M24.00 177.65L20.09 178.50" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M22.59 170.18L18.64 170.81" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M25.60 162.25L17.64 163.04" stroke="#e0e0e0" strokeWidth="1.7" />
        <path d="M21.10 155.06L17.10 155.22" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M21.02 147.47L17.03 147.39" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M21.40 139.88L17.41 139.56" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M22.22 132.33L18.25 131.78" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M31.32 126.39L19.56 124.05" stroke="#e0e0e0" strokeWidth="2.8" />
        <text x="46.04" y="136.32" fill="#f0f0f0" fontSize="23" fontFamily="Arial,sans-serif" textAnchor="middle">3</text>
        <path d="M25.18 117.43L21.31 116.42" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M27.31 110.14L23.51 108.90" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M29.87 102.98L26.15 101.53" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M32.85 95.99L29.22 94.32" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M39.76 91.08L32.70 87.30" stroke="#e0e0e0" strokeWidth="1.7" />
        <path d="M40.01 82.60L36.60 80.51" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M44.17 76.24L40.89 73.95" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M48.69 70.14L45.55 67.66" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M53.57 64.31L50.58 61.65" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M64.44 64.44L55.95 55.95" stroke="#e0e0e0" strokeWidth="2.8" />
        <text x="75.05" y="82.05" fill="#f0f0f0" fontSize="23" fontFamily="Arial,sans-serif" textAnchor="middle">4</text>
        <path d="M64.31 53.57L61.65 50.58" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M70.14 48.69L67.66 45.55" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M76.24 44.17L73.95 40.89" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M82.60 40.01L80.51 36.60" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M91.08 39.76L87.30 32.70" stroke="#e0e0e0" strokeWidth="1.7" />
        <path d="M95.99 32.85L94.32 29.22" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M102.98 29.87L101.53 26.15" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M110.14 27.31L108.90 23.51" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M117.43 25.18L116.42 21.31" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M126.39 31.32L124.05 19.56" stroke="#e0e0e0" strokeWidth="2.8" />
        <text x="129.32" y="53.04" fill="#f0f0f0" fontSize="23" fontFamily="Arial,sans-serif" textAnchor="middle">5</text>
        <path d="M132.33 22.22L131.78 18.25" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M139.88 21.40L139.56 17.41" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M147.47 21.02L147.39 17.03" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M155.06 21.10L155.22 17.10" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M162.25 25.60L163.04 17.64" stroke="#e0e0e0" strokeWidth="1.7" />
        <path d="M170.18 22.59L170.81 18.64" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M177.65 24.00L178.50 20.09" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M185.02 25.84L186.10 21.99" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M192.26 28.12L193.57 24.34" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M196.30 38.21L200.90 27.12" stroke="#e0e0e0" strokeWidth="2.8" />
        <text x="190.56" y="59.07" fill="#f0f0f0" fontSize="23" fontFamily="Arial,sans-serif" textAnchor="middle">6</text>
        <path d="M206.30 33.93L208.04 30.33" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M213.03 37.45L214.99 33.96" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M219.55 41.35L221.71 37.99" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M225.82 45.64L228.18 42.40" stroke="#e0e0e0" strokeWidth="0.9" />
        <path d="M229.30 53.37L234.37 47.19" stroke="#e34242" strokeWidth="1.7" />
        <path d="M237.57 55.27L240.28 52.34" stroke="#e34242" strokeWidth="0.9" />
        <path d="M242.99 60.59L245.87 57.82" stroke="#e34242" strokeWidth="0.9" />
        <path d="M248.09 66.22L251.13 63.62" stroke="#e34242" strokeWidth="0.9" />
        <path d="M252.85 72.14L256.04 69.73" stroke="#e34242" strokeWidth="0.9" />
        <path d="M250.61 82.78L260.59 76.11" stroke="#e34242" strokeWidth="2.8" />
        <text x="238.14" y="98.11" fill="#f0f0f0" fontSize="23" fontFamily="Arial,sans-serif" textAnchor="middle">7</text>
        <path d="M261.29 84.77L264.74 82.75" stroke="#e34242" strokeWidth="0.9" />
        <path d="M264.94 91.44L268.50 89.62" stroke="#e34242" strokeWidth="0.9" />
        <path d="M268.19 98.30L271.85 96.70" stroke="#e34242" strokeWidth="0.9" />
        <path d="M271.03 105.35L274.78 103.97" stroke="#e34242" strokeWidth="0.9" />
        <path d="M269.62 113.71L277.27 111.39" stroke="#e34242" strokeWidth="1.7" />
        <path d="M275.44 119.89L279.33 118.95" stroke="#e34242" strokeWidth="0.9" />
        <path d="M276.99 127.32L280.93 126.62" stroke="#e34242" strokeWidth="0.9" />
        <path d="M278.11 134.84L282.08 134.37" stroke="#e34242" strokeWidth="0.9" />
        <path d="M278.78 142.41L282.77 142.17" stroke="#e34242" strokeWidth="0.9" />
        <path d="M271.00 150.00L283.00 150.00" stroke="#e34242" strokeWidth="2.8" />
        <text x="256.00" y="157.00" fill="#f0f0f0" fontSize="23" fontFamily="Arial,sans-serif" textAnchor="middle">8</text>
        <text x="150" y="72" fill="#ddd" fontSize="9" textAnchor="middle" fontFamily="Arial,sans-serif">×1000 RPM</text>
        <g>
          <circle cx="211" cy="207" r="39" fill="#202123" stroke="#666" strokeWidth="2" />
          <path d="M207 239 A32 32 0 0 0 242 208" fill="none" stroke="#aaa" strokeWidth="2" strokeDasharray="2 3" />
          <path d="M240 198L244 204" stroke="#dd3838" strokeWidth="2" />
          <g fill="#ddd" fontSize="12" fontFamily="Arial,sans-serif">
            <text x="198" y="235">C</text>
            <text x="231" y="196">H</text>
          </g>
          <path d="M211 207L212 235" stroke="#eee" strokeWidth="3" strokeLinecap="round" />
          <circle cx="211" cy="207" r="5" fill="#333" />
          <path d="M225 207v12m-5 2q3-3 6 0t6 0m-12 5q3-3 6 0t6 0" fill="none" stroke="#aaa" strokeWidth="1.3" />
        </g>
        <g className="needle">
          <path d="M146 143 L150 276 L154 143 Z" fill="#f3f3f3" />
        </g>
        <circle cx="150" cy="150" r="14" fill="#292a2c" stroke="#343537" />
        <circle cx="150" cy="150" r="9" fill="#212224" />
      </svg>
      <span className="swift-loader__label">{label}</span>
    </div>
  );
}
