/** Arte da marca usada quando a moto ainda não tem foto. */
export default function MotoArte({ moto }) {
  const cor = moto.cor || '#e10600'
  const isScooter = moto.categoria === 'scooter' || moto.categoria === 'eletrica'
  return (
    <div className="moto-art" aria-hidden="true">
      <svg className="moto-art-bg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice">
        <rect width="400" height="300" fill="#ffd200" />
        <path d="M250 0 L400 0 L400 300 L130 300 Z" fill="#0b0b0b" opacity=".92" />
        <g stroke="#0b0b0b" strokeWidth="4" opacity=".14">
          <line x1="0" y1="60" x2="120" y2="60" />
          <line x1="20" y1="90" x2="90" y2="90" />
          <line x1="0" y1="120" x2="150" y2="120" />
        </g>
        <rect y="262" width="400" height="38" fill="#0b0b0b" opacity=".12" />
      </svg>
      <div className="moto-art-name">{moto.marca}</div>
      {isScooter ? <Scooter cor={cor} /> : <Moto cor={cor} trail={moto.categoria === 'trail'} />}
    </div>
  )
}

function Wheel({ cx, cy, r }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#111" />
      <circle cx={cx} cy={cy} r={r - 9} fill="#2a2a2a" />
      <circle cx={cx} cy={cy} r={r - 16} fill="none" stroke="#9a9a9a" strokeWidth="3" />
      <circle cx={cx} cy={cy} r="6" fill="#d9d9d9" />
    </g>
  )
}

function Moto({ cor, trail }) {
  const r = trail ? 40 : 36
  return (
    <svg className="moto" viewBox="0 0 300 170">
      <Wheel cx={62} cy={170 - r - 2} r={r} />
      <Wheel cx={238} cy={170 - r - 2} r={r} />
      {/* balança e escape */}
      <path d="M62 128 L130 104 L150 110" stroke="#1a1a1a" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M110 120 L40 112" stroke="#8c8c8c" strokeWidth="8" strokeLinecap="round" />
      {/* motor */}
      <rect x="118" y="92" width="58" height="40" rx="8" fill="#2b2b2b" />
      <rect x="126" y="100" width="20" height="24" rx="3" fill="#4a4a4a" />
      {/* garfo */}
      <path d={trail ? 'M238 130 L206 46' : 'M238 132 L210 58'} stroke="#c9c9c9" strokeWidth="8" strokeLinecap="round" />
      {/* tanque e carenagem */}
      <path d="M112 80 Q132 48 186 52 L214 62 L200 92 L120 96 Z" fill={cor} stroke="#0b0b0b" strokeWidth="3" />
      <path d="M190 56 L222 46 L226 70 L204 92 Z" fill={cor} stroke="#0b0b0b" strokeWidth="3" />
      {/* banco */}
      <path d="M60 76 Q90 62 132 70 L122 84 L66 88 Z" fill="#111" />
      {/* rabeta */}
      <path d="M34 72 L70 74 L68 90 L44 88 Z" fill={cor} stroke="#0b0b0b" strokeWidth="3" />
      {/* guidão e farol */}
      <path d="M200 40 L226 34" stroke="#111" strokeWidth="6" strokeLinecap="round" />
      <circle cx="230" cy="60" r="7" fill="#fff6c2" stroke="#0b0b0b" strokeWidth="2" />
    </svg>
  )
}

function Scooter({ cor }) {
  return (
    <svg className="moto" viewBox="0 0 300 170">
      <Wheel cx={70} cy={140} r={28} />
      <Wheel cx={232} cy={140} r={28} />
      <path d="M232 140 L206 50" stroke="#c9c9c9" strokeWidth="8" strokeLinecap="round" />
      <path d="M40 120 Q40 80 90 78 L150 80 L160 118 L230 116 L214 66 Q210 52 196 46 L188 120 Q150 140 110 136 Q60 132 40 120 Z" fill={cor} stroke="#0b0b0b" strokeWidth="3" />
      <path d="M60 78 Q90 62 140 72 L136 84 L66 86 Z" fill="#111" />
      <path d="M196 38 L222 32" stroke="#111" strokeWidth="6" strokeLinecap="round" />
      <circle cx="214" cy="58" r="7" fill="#fff6c2" stroke="#0b0b0b" strokeWidth="2" />
      <rect x="140" y="112" width="60" height="8" rx="4" fill="#111" />
    </svg>
  )
}
