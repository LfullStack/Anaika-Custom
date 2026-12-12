import { useId } from 'react'
import type { DesignSide, GarmentType } from '../../types'
import { shadeColor } from '../../lib/format'

interface GarmentSvgProps {
  type: GarmentType
  color: string
  side: DesignSide
}

export function GarmentSvg({ type, color, side }: GarmentSvgProps) {
  const rawId = useId()
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '')
  const light = shadeColor(color, 10)
  const lighter = shadeColor(color, 20)
  const dark = shadeColor(color, -7)
  const darker = shadeColor(color, -20)
  const deepest = shadeColor(color, -38)
  const seam = shadeColor(color, -16)
  const isHoodie = type === 'hoodie'
  const isBack = side === 'back'

  return (
    <svg
      className="garment-svg"
      viewBox="0 0 600 720"
      role="presentation"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`fabric-${uid}`} x1="0.12" y1="0" x2="0.88" y2="1">
          <stop offset="0" stopColor={lighter} />
          <stop offset="0.36" stopColor={light} />
          <stop offset="0.7" stopColor={color} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <linearGradient id={`sleeve-${uid}`} x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor={light} />
          <stop offset="0.62" stopColor={color} />
          <stop offset="1" stopColor={shadeColor(color, -12)} />
        </linearGradient>
        <linearGradient id={`shade-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.16" />
          <stop offset="0.15" stopColor="#000" stopOpacity="0" />
          <stop offset="0.85" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.15" />
        </linearGradient>
        <radialGradient id={`glow-${uid}`} cx="0.34" cy="0.18" r="0.7">
          <stop offset="0" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.03" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <pattern id={`rib-${uid}`} width="9" height="9" patternUnits="userSpaceOnUse">
          <rect width="9" height="9" fill={dark} />
          <path d="M0 0V9M4.5 0V9" stroke={shadeColor(color, -18)} strokeWidth="1.3" opacity="0.65" />
        </pattern>
        <filter id={`soft-${uid}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
        <filter id={`grain-${uid}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="noise" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.055" />
          </feComponentTransfer>
        </filter>
      </defs>

      <ellipse cx="300" cy="690" rx="196" ry="17" fill="#000" opacity="0.16" filter={`url(#soft-${uid})`} />

      {isHoodie ? (
        <>
          <path
            d="M206 172C196 82 258 56 300 56s104 26 94 116c-17 40-171 40-188 0Z"
            fill={shadeColor(color, -5)}
            stroke={seam}
            strokeWidth="2"
          />
          <path
            d="M238 166c-6-58 29-80 62-80s68 22 62 80c-20 27-104 27-124 0Z"
            fill={darker}
          />
          <path
            d="M248 166c2-42 25-58 52-58s50 16 52 58"
            fill="none"
            stroke={deepest}
            strokeOpacity="0.45"
            strokeWidth="7"
          />
        </>
      ) : null}

      {/* Mangas */}
      <path
        d={isHoodie ? 'M188 160 128 238 50 428l73 64 91-159 10-152Z' : 'M195 158 138 234 55 428l72 64 88-166 11-146Z'}
        fill={`url(#sleeve-${uid})`}
        stroke={seam}
        strokeOpacity="0.5"
        strokeWidth="1.4"
      />
      <path
        d={isHoodie ? 'M412 160 472 238 550 428l-73 64-91-159-10-152Z' : 'M405 158 462 234 545 428l-72 64-88-166-11-146Z'}
        fill={`url(#sleeve-${uid})`}
        stroke={seam}
        strokeOpacity="0.5"
        strokeWidth="1.4"
      />
      <path
        d="M55 428 127 492 111 514 38 451Z"
        fill={`url(#rib-${uid})`}
        stroke={seam}
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />
      <path
        d="M545 428 473 492 489 514 562 451Z"
        fill={`url(#rib-${uid})`}
        stroke={seam}
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />

      {/* Cuerpo */}
      <path
        d={
          isHoodie
            ? 'M216 152c31 38 137 38 168 0l39 12c22 7 32 27 32 50l-6 426c-1 22-16 36-39 36H190c-23 0-38-14-39-36l-6-426c0-23 10-43 32-50Z'
            : 'M218 150c30 40 134 40 164 0l38 11c22 7 32 27 32 50l-6 429c-1 22-16 36-39 36H192c-23 0-38-14-39-36l-6-429c0-23 10-43 32-50Z'
        }
        fill={`url(#fabric-${uid})`}
        stroke={seam}
        strokeOpacity="0.6"
        strokeWidth="1.6"
      />
      <path
        d="M158 636h284v24c0 10-8 16-19 16H177c-11 0-19-6-19-16Z"
        fill={`url(#rib-${uid})`}
        stroke={seam}
        strokeOpacity="0.6"
        strokeWidth="1.2"
      />
      <path d="M159 636h282" stroke={deepest} strokeOpacity="0.28" strokeWidth="1.5" />

      {isHoodie && !isBack ? (
        <>
          <path
            d="M214 492c-2 10-2 130-2 130 0 11 7 17 18 17h140c11 0 18-6 18-17 0 0 0-120-2-130Z"
            fill={shadeColor(color, -4)}
            stroke={seam}
            strokeOpacity="0.55"
            strokeWidth="1.5"
            opacity="0.92"
          />
          <path d="M214 492h172" stroke={lighter} strokeOpacity="0.35" strokeWidth="2.5" />
          <path d="M272 159c-2 28-1 57 2 84" fill="none" stroke={deepest} strokeWidth="5" strokeLinecap="round" />
          <path d="M328 159c2 28 1 57-2 84" fill="none" stroke={deepest} strokeWidth="5" strokeLinecap="round" />
          <circle cx="274" cy="246" r="4" fill={lighter} stroke={deepest} strokeWidth="1" />
          <circle cx="326" cy="246" r="4" fill={lighter} stroke={deepest} strokeWidth="1" />
        </>
      ) : null}

      {isHoodie ? (
        <path
          d="M232 157c18 34 118 34 136 0"
          fill="none"
          stroke={`url(#rib-${uid})`}
          strokeWidth="21"
          strokeLinecap="round"
        />
      ) : (
        <>
          <ellipse cx="300" cy="151" rx="69" ry="24" fill={deepest} opacity="0.6" />
          <ellipse cx="300" cy="151" rx="82" ry="31" fill="none" stroke={light} strokeWidth="18" />
          <ellipse cx="300" cy="151" rx="83" ry="32" fill="none" stroke={darker} strokeOpacity="0.35" strokeWidth="2" />
        </>
      )}

      {isBack ? (
        <>
          <path d="M300 168v480" stroke={seam} strokeOpacity="0.22" strokeWidth="1.4" strokeDasharray="5 6" />
          <path
            d="M232 156c16 26 120 26 136 0"
            fill="none"
            stroke={seam}
            strokeOpacity="0.38"
            strokeWidth="2"
          />
        </>
      ) : null}

      {/* Pliegues y luz */}
      <g fill="none" stroke={deepest} strokeLinecap="round">
        <path d="M247 250c10 48 8 86 1 122" strokeOpacity="0.11" strokeWidth="3" />
        <path d="M354 258c-8 40-6 74-1 106" strokeOpacity="0.1" strokeWidth="2.5" />
        <path d="M196 310c8 61 8 130 4 206" strokeOpacity="0.1" strokeWidth="3" />
        <path d="M405 318c-7 55-6 126-3 192" strokeOpacity="0.09" strokeWidth="3" />
        <path d="M287 196c-1 54-2 101-1 146" strokeOpacity="0.05" strokeWidth="2" />
      </g>
      <path
        d={
          isHoodie
            ? 'M216 152c31 38 137 38 168 0l39 12c22 7 32 27 32 50l-6 426c-1 22-16 36-39 36H190c-23 0-38-14-39-36l-6-426c0-23 10-43 32-50Z'
            : 'M218 150c30 40 134 40 164 0l38 11c22 7 32 27 32 50l-6 429c-1 22-16 36-39 36H192c-23 0-38-14-39-36l-6-429c0-23 10-43 32-50Z'
        }
        fill={`url(#shade-${uid})`}
        pointerEvents="none"
      />
      <path
        d={
          isHoodie
            ? 'M216 152c31 38 137 38 168 0l39 12c22 7 32 27 32 50l-6 426c-1 22-16 36-39 36H190c-23 0-38-14-39-36l-6-426c0-23 10-43 32-50Z'
            : 'M218 150c30 40 134 40 164 0l38 11c22 7 32 27 32 50l-6 429c-1 22-16 36-39 36H192c-23 0-38-14-39-36l-6-429c0-23 10-43 32-50Z'
        }
        fill={`url(#glow-${uid})`}
        pointerEvents="none"
      />

      <path
        d={
          isHoodie
            ? 'M216 152c31 38 137 38 168 0l39 12c22 7 32 27 32 50l-6 426c-1 22-16 36-39 36H190c-23 0-38-14-39-36l-6-426c0-23 10-43 32-50Z'
            : 'M218 150c30 40 134 40 164 0l38 11c22 7 32 27 32 50l-6 429c-1 22-16 36-39 36H192c-23 0-38-14-39-36l-6-429c0-23 10-43 32-50Z'
        }
        filter={`url(#grain-${uid})`}
        opacity="0.5"
        pointerEvents="none"
      />
    </svg>
  )
}
