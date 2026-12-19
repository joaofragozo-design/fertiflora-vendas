'use client'

import { useEffect, useState } from 'react'
import { ChevronRight, FileCheck2, House, Truck } from 'lucide-react'

type Sistema = { id: 'logistica' | 'vendas' | 'cte'; nome: string; descricao: string; url: string }

const ICONE = { logistica: Truck, cte: FileCheck2 } as const

/**
 * Atalhos para os outros sistemas do portal (fertiflora.vercel.app), só os que a pessoa pode usar.
 * A lista vem do próprio portal (/api/sistemas, mesmo endereço). Links normais (<a>), não <Link>:
 * o Link do Next colocaria /vendas na frente.
 */
export function OutrosSistemas() {
  const [sistemas, setSistemas] = useState<Sistema[] | null>(null)
  useEffect(() => {
    fetch('/api/sistemas', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { sistemas?: Sistema[] } | null) => setSistemas(d?.sistemas?.filter((s) => s.id !== 'vendas') ?? null))
      .catch(() => setSistemas(null))
  }, [])
  if (!sistemas) return null

  const itens = [...sistemas, { id: 'inicio', nome: 'Início', descricao: 'Página inicial com todos os sistemas', url: '/' }]
  return (
    <section className="flex flex-col gap-2">
      <h2 className="px-1 text-xs font-semibold uppercase tracking-wider text-white/40">Outros sistemas</h2>
      {itens.map((s) => {
        const Icone = ICONE[s.id as keyof typeof ICONE] ?? House
        return (
          <a key={s.id} href={s.url} className="glass flex items-center gap-3 rounded-2xl p-4 transition-colors hover:bg-white/10">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white/70">
              <Icone className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-display text-sm font-bold">{s.nome}</div>
              <div className="text-xs text-white/50">{s.descricao}</div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-white/30" />
          </a>
        )
      })}
    </section>
  )
}
