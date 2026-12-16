'use client'

import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'
import type { Map as MapaLeaflet, Marker } from 'leaflet'

export type Ponto = {
  id: string
  lat: number
  lng: number
  titulo: string
  etiqueta: string
}

type Props = {
  pontos: Ponto[]
  ativo?: string
  aoSelecionar?: (id: string) => void
  zoom?: number
  className?: string
}

/**
 * Leaflet + OpenStreetMap: mapa de verdade, sem chave de API e sem custo.
 * Carregado só no navegador — a biblioteca toca em `window` na importação.
 */
export default function Mapa({ pontos, ativo, aoSelecionar, zoom = 12, className }: Props) {
  const caixa = useRef<HTMLDivElement>(null)
  const mapa = useRef<MapaLeaflet | null>(null)
  const alfinetes = useRef<Record<string, Marker>>({})
  const aoSelecionarRef = useRef(aoSelecionar)
  aoSelecionarRef.current = aoSelecionar
  const chave = pontos.map((p) => p.id).join('|')

  useEffect(() => {
    let vivo = true

    async function montar() {
      const L = (await import('leaflet')).default
      if (!vivo || !caixa.current || mapa.current) return

      const centro = pontos.length
        ? ([media(pontos.map((p) => p.lat)), media(pontos.map((p) => p.lng))] as [number, number])
        : ([-7.23, -39.35] as [number, number]) // fallback: coração do Cariri

      const m = L.map(caixa.current, { scrollWheelZoom: false, zoomControl: true }).setView(centro, zoom)
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© OpenStreetMap',
      }).addTo(m)

      pontos.forEach((ponto) => {
        const icone = L.divIcon({
          className: '',
          html: `<div class="alfinete" data-id="${ponto.id}"><b>${ponto.etiqueta}</b></div>`,
          iconSize: [34, 34],
          iconAnchor: [17, 34],
        })
        const marcador = L.marker([ponto.lat, ponto.lng], { icon: icone, title: ponto.titulo }).addTo(m)
        marcador.on('click', () => aoSelecionarRef.current?.(ponto.id))
        alfinetes.current[ponto.id] = marcador
      })

      if (pontos.length > 1) {
        m.fitBounds(pontos.map((p) => [p.lat, p.lng] as [number, number]), { padding: [46, 46] })
      }

      mapa.current = m
      // o container só ganha altura depois do layout; sem isso o mapa nasce cinza
      window.setTimeout(() => m.invalidateSize(), 120)
    }

    montar()

    return () => {
      vivo = false
      mapa.current?.remove()
      mapa.current = null
      alfinetes.current = {}
    }
    // o mapa se refaz quando o conjunto de imóveis muda (filtro, cadastro);
    // mudanças só de seleção vão no efeito abaixo
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave])

  useEffect(() => {
    Object.entries(alfinetes.current).forEach(([id, marcador]) => {
      const elemento = marcador.getElement()?.querySelector('.alfinete')
      elemento?.classList.toggle('ativo', id === ativo)
    })
    if (ativo && mapa.current && alfinetes.current[ativo]) {
      mapa.current.panTo(alfinetes.current[ativo].getLatLng(), { animate: true })
    }
  }, [ativo])

  return <div ref={caixa} className={className} aria-label="Mapa dos imóveis" role="application" />
}

const media = (valores: number[]) =>
  valores.length ? valores.reduce((a, b) => a + b, 0) / valores.length : 0
