import { useState } from 'react'
import type { ReactNode } from 'react'
import { Minus, Plus } from 'lucide-react'

interface AccordionProps {
  items: Array<{ question: string; answer: ReactNode }>
  defaultOpen?: number | null
}

export function Accordion({ items, defaultOpen = 0 }: AccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpen)

  return (
    <div className="accordion">
      {items.map((item, index) => {
        const isOpen = openIndex === index
        return (
          <div className={`accordion-item ${isOpen ? 'is-open' : ''}`} key={item.question}>
            <button
              type="button"
              className="accordion-trigger"
              aria-expanded={isOpen}
              aria-controls={`accordion-panel-${index}`}
              id={`accordion-trigger-${index}`}
              onClick={() => setOpenIndex(isOpen ? null : index)}
            >
              <span>{item.question}</span>
              <span className="accordion-icon" aria-hidden="true">
                {isOpen ? <Minus size={17} /> : <Plus size={17} />}
              </span>
            </button>
            <div
              className="accordion-panel"
              id={`accordion-panel-${index}`}
              role="region"
              aria-labelledby={`accordion-trigger-${index}`}
              hidden={!isOpen}
            >
              <div>{item.answer}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
