import { useEffect } from 'react'

interface SeoProps {
  title: string
  description?: string
  image?: string
  type?: 'website' | 'product' | 'article'
  noIndex?: boolean
  jsonLd?: Record<string, unknown>
}

const BASE_TITLE = 'ANAIKA — Custom Design'

function setMeta(selector: string, attribute: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector)
  if (!element) {
    element = document.createElement('meta')
    const [attr, value] = selector.replace(/^meta\[|\]$/g, '').split('=')
    element.setAttribute(attr, value.replaceAll('"', ''))
    document.head.appendChild(element)
  }
  element.setAttribute(attribute, content)
}

export function Seo({ title, description, image, type = 'website', noIndex, jsonLd }: SeoProps) {
  useEffect(() => {
    const fullTitle = title ? `${title} · ANAIKA` : BASE_TITLE
    document.title = fullTitle
    if (description) {
      setMeta('meta[name="description"]', 'content', description)
      setMeta('meta[property="og:description"]', 'content', description)
    }
    setMeta('meta[property="og:title"]', 'content', fullTitle)
    setMeta('meta[property="og:type"]', 'content', type)
    if (image) setMeta('meta[property="og:image"]', 'content', image)
    setMeta('meta[name="robots"]', 'content', noIndex ? 'noindex, nofollow' : 'index, follow')

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = window.location.href

    let script: HTMLScriptElement | null = null
    if (jsonLd) {
      script = document.createElement('script')
      script.type = 'application/ld+json'
      script.text = JSON.stringify(jsonLd)
      script.dataset.seo = 'jsonld'
      document.head.appendChild(script)
    }
    return () => {
      if (script) script.remove()
    }
  }, [title, description, image, type, noIndex, jsonLd])

  return null
}
