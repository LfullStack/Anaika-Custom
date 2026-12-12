import type { DesignElement, DesignSide, Personalization } from '../../types'
import { GarmentSvg } from './GarmentSvg'

export function ElementContent({ element }: { element: DesignElement }) {
  if (element.type === 'image') {
    return (
      <img
        src={element.src}
        alt=""
        draggable={false}
        style={{ width: '100%', height: 'auto', display: 'block' }}
      />
    )
  }
  return (
    <span
      className="design-text"
      style={{
        fontFamily: element.fontFamily,
        fontSize: `${element.fontSize}cqw`,
        color: element.color,
        fontWeight: element.fontWeight,
        fontStyle: element.fontStyle,
        letterSpacing: `${element.letterSpacing}em`,
        textAlign: element.textAlign,
        lineHeight: 1.05,
      }}
    >
      {element.text}
    </span>
  )
}

export function DesignPreview({
  design,
  side = design.side,
  className = '',
  showFrame = false,
}: {
  design: Personalization
  side?: DesignSide
  className?: string
  showFrame?: boolean
}) {
  const elements = design.sides?.[side] || []
  const area = design.printAreas[side]
  return (
    <div className={`design-preview ${className}`.trim()}>
      <GarmentSvg type={design.garmentType} color={design.color} side={side} />
      <div
        className={`preview-print-area ${showFrame ? 'preview-print-area--guided' : ''}`}
        style={{
          left: `${area.x}%`,
          top: `${area.y}%`,
          width: `${area.width}%`,
          height: `${area.height}%`,
        }}
      >
        <div className="preview-print-clip">
          {[...elements]
            .sort((a, b) => a.zIndex - b.zIndex)
            .map((element) => (
              <div
                key={element.id}
                className="preview-element"
                style={{
                  left: `${element.x}%`,
                  top: `${element.y}%`,
                  width: element.type === 'image' ? `${element.width}%` : undefined,
                  opacity: element.opacity,
                  zIndex: element.zIndex,
                  transform: `translate(-50%, -50%) rotate(${element.rotation}deg)`,
                }}
              >
                <ElementContent element={element} />
              </div>
            ))}
        </div>
      </div>
      <span className="design-preview__side">{side === 'front' ? 'Frente' : 'Espalda'}</span>
    </div>
  )
}

export function DesignDuo({ design, className = '' }: { design: Personalization; className?: string }) {
  const hasFront = (design.sides?.front?.length || 0) > 0
  const hasBack = (design.sides?.back?.length || 0) > 0
  if (hasFront && hasBack) {
    return (
      <div className={`design-duo ${className}`.trim()}>
        <DesignPreview design={design} side="front" />
        <DesignPreview design={design} side="back" />
      </div>
    )
  }
  return <DesignPreview design={design} side={hasBack ? 'back' : 'front'} className={className} />
}
