import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { RotateCw, Scaling, Trash2 } from 'lucide-react'
import type {
  DesignElement,
  DesignSide,
  GarmentType,
  ImageDesignElement,
  PrintArea,
  TextDesignElement,
} from '../../types'
import { GarmentSvg } from './GarmentSvg'
import { ElementContent } from './DesignPreview'

type InteractionMode = 'move' | 'scale' | 'rotate'

interface DragState {
  mode: InteractionMode
  id: string
  startClientX: number
  startClientY: number
  startElement: DesignElement
  centerX: number
  centerY: number
  startDistance: number
  startAngle: number
}

interface DesignCanvasProps {
  garmentType: GarmentType
  color: string
  side: DesignSide
  area: PrintArea
  elements: DesignElement[]
  selectedId: string | null
  editable?: boolean
  showGuides?: boolean
  onSelect: (id: string | null) => void
  onChange: (elements: DesignElement[]) => void
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

export function DesignCanvas({
  garmentType,
  color,
  side,
  area,
  elements,
  selectedId,
  editable = true,
  showGuides = true,
  onSelect,
  onChange,
}: DesignCanvasProps) {
  const areaRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<DragState | null>(null)
  const [interacting, setInteracting] = useState(false)
  const elementsRef = useRef(elements)
  elementsRef.current = elements

  const updateElement = useCallback(
    (id: string, patch: Partial<TextDesignElement> | Partial<ImageDesignElement>) => {
      onChange(
        elementsRef.current.map((element) =>
          element.id === id ? ({ ...element, ...patch } as DesignElement) : element,
        ),
      )
    },
    [onChange],
  )

  const removeElement = useCallback(
    (id: string) => {
      onChange(elementsRef.current.filter((element) => element.id !== id))
      onSelect(null)
    },
    [onChange, onSelect],
  )

  useEffect(() => {
    if (!editable) return
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
      if (!selectedId) return
      const element = elementsRef.current.find((item) => item.id === selectedId)
      if (!element) return
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault()
        removeElement(selectedId)
        return
      }
      const step = event.shiftKey ? 5 : 1
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        updateElement(selectedId, { x: clamp(element.x - step, 0, 100) })
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        updateElement(selectedId, { x: clamp(element.x + step, 0, 100) })
      } else if (event.key === 'ArrowUp') {
        event.preventDefault()
        updateElement(selectedId, { y: clamp(element.y - step, 0, 100) })
      } else if (event.key === 'ArrowDown') {
        event.preventDefault()
        updateElement(selectedId, { y: clamp(element.y + step, 0, 100) })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [editable, selectedId, removeElement, updateElement])

  const beginInteraction = (event: ReactPointerEvent, element: DesignElement, mode: InteractionMode) => {
    if (!editable) return
    event.stopPropagation()
    event.preventDefault()
    onSelect(element.id)
    const rect = areaRef.current?.getBoundingClientRect()
    if (!rect) return
    const centerX = rect.left + (rect.width * element.x) / 100
    const centerY = rect.top + (rect.height * element.y) / 100
    const dx = event.clientX - centerX
    const dy = event.clientY - centerY
    dragRef.current = {
      mode,
      id: element.id,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startElement: { ...element },
      centerX,
      centerY,
      startDistance: Math.max(4, Math.hypot(dx, dy)),
      startAngle: (Math.atan2(dy, dx) * 180) / Math.PI,
    }
    setInteracting(true)
    ;(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId)
  }

  const handlePointerMove = (event: ReactPointerEvent) => {
    const drag = dragRef.current
    const rect = areaRef.current?.getBoundingClientRect()
    if (!drag || !rect) return

    if (drag.mode === 'move') {
      const dxPercent = ((event.clientX - drag.startClientX) / rect.width) * 100
      const dyPercent = ((event.clientY - drag.startClientY) / rect.height) * 100
      updateElement(drag.id, {
        x: clamp(drag.startElement.x + dxPercent, 0, 100),
        y: clamp(drag.startElement.y + dyPercent, 0, 100),
      })
      return
    }

    const dx = event.clientX - drag.centerX
    const dy = event.clientY - drag.centerY

    if (drag.mode === 'rotate') {
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI
      let rotation = drag.startElement.rotation + (angle - drag.startAngle)
      while (rotation > 180) rotation -= 360
      while (rotation < -180) rotation += 360
      if (event.shiftKey) rotation = Math.round(rotation / 15) * 15
      updateElement(drag.id, { rotation: Math.round(rotation * 10) / 10 })
      return
    }

    const distance = Math.max(4, Math.hypot(dx, dy))
    const ratio = distance / drag.startDistance
    if (drag.startElement.type === 'image') {
      updateElement(drag.id, {
        width: Math.round(clamp(drag.startElement.width * ratio, 6, 110) * 10) / 10,
      })
    } else {
      updateElement(drag.id, {
        fontSize: Math.round(clamp(drag.startElement.fontSize * ratio, 2.5, 45) * 10) / 10,
      })
    }
  }

  const endInteraction = () => {
    dragRef.current = null
    setInteracting(false)
  }

  const ordered = [...elements].sort((a, b) => a.zIndex - b.zIndex)

  return (
    <div
      className={`design-canvas ${interacting ? 'is-interacting' : ''}`}
      onPointerDown={() => onSelect(null)}
      onPointerMove={handlePointerMove}
      onPointerUp={endInteraction}
      onPointerCancel={endInteraction}
    >
      <GarmentSvg type={garmentType} color={color} side={side} />
      <div
        ref={areaRef}
        className={`canvas-print-area ${showGuides ? 'is-guided' : ''}`}
        style={{
          left: `${area.x}%`,
          top: `${area.y}%`,
          width: `${area.width}%`,
          height: `${area.height}%`,
        }}
        onPointerDown={(event) => {
          if (event.target === event.currentTarget) onSelect(null)
          event.stopPropagation()
        }}
      >
        <span className="canvas-print-label" aria-hidden="true">
          Área de impresión
        </span>
        <div className="canvas-print-clip">
          {ordered.map((element) => {
            const selected = selectedId === element.id
            return (
              <div
                key={element.id}
                className={`canvas-element ${selected ? 'is-selected' : ''}`}
                style={{
                  left: `${element.x}%`,
                  top: `${element.y}%`,
                  width: element.type === 'image' ? `${element.width}%` : 'max-content',
                  opacity: element.opacity,
                  zIndex: element.zIndex,
                  transform: `translate(-50%, -50%) rotate(${element.rotation}deg)`,
                }}
                onPointerDown={(event) => beginInteraction(event, element, 'move')}
              >
                <ElementContent element={element} />
                {editable && selected ? (
                  <>
                    <span className="canvas-outline" aria-hidden="true" />
                    <button
                      type="button"
                      className="canvas-handle canvas-handle--delete"
                      aria-label="Eliminar elemento"
                      onPointerDown={(event) => event.stopPropagation()}
                      onClick={(event) => {
                        event.stopPropagation()
                        removeElement(element.id)
                      }}
                    >
                      <Trash2 size={13} />
                    </button>
                    <button
                      type="button"
                      className="canvas-handle canvas-handle--rotate"
                      aria-label="Rotar elemento"
                      onPointerDown={(event) => beginInteraction(event, element, 'rotate')}
                    >
                      <RotateCw size={13} />
                    </button>
                    <button
                      type="button"
                      className="canvas-handle canvas-handle--scale"
                      aria-label="Cambiar tamaño"
                      onPointerDown={(event) => beginInteraction(event, element, 'scale')}
                    >
                      <Scaling size={13} />
                    </button>
                  </>
                ) : null}
              </div>
            )
          })}
        </div>
      </div>
      <span className="canvas-side-label">{side === 'front' ? 'Frente' : 'Espalda'}</span>
    </div>
  )
}
