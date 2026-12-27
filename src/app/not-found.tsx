import Link from 'next/link'
import { Compass, ArrowLeft, Radio } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { StarfishMascot } from '@/components/shared/starfish-mascot'

function PixelFish({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 10"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {/* Tail */}
      <rect x="0" y="2" width="2" height="2" fill="#38bdf8" />
      <rect x="0" y="6" width="2" height="2" fill="#38bdf8" />
      <rect x="2" y="3" width="2" height="4" fill="#2EC4B6" />
      {/* Body */}
      <rect x="4" y="2" width="8" height="6" fill="#2EC4B6" />
      <rect x="6" y="1" width="4" height="1" fill="#38bdf8" />
      <rect x="6" y="8" width="4" height="1" fill="#38bdf8" />
      <rect x="12" y="3" width="2" height="4" fill="#2EC4B6" />
      <rect x="14" y="4" width="2" height="2" fill="#38bdf8" />
      {/* Stripe */}
      <rect x="7" y="2" width="2" height="6" fill="#F4EBD0" opacity="0.8" />
      {/* Eye */}
      <rect x="11" y="3" width="2" height="2" fill="#FFFFFF" />
      <rect x="12" y="4" width="1" height="1" fill="#072033" />
    </svg>
  )
}

function PixelAnchor({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 13 14"
      className={className}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <rect x="5" y="0" width="3" height="1" fill="currentColor" />
      <rect x="4" y="1" width="1" height="2" fill="currentColor" />
      <rect x="8" y="1" width="1" height="2" fill="currentColor" />
      <rect x="5" y="3" width="3" height="1" fill="currentColor" />
      <rect x="2" y="5" width="9" height="1" fill="currentColor" />
      <rect x="6" y="4" width="1" height="8" fill="currentColor" />
      <rect x="1" y="9" width="2" height="2" fill="currentColor" />
      <rect x="10" y="9" width="2" height="2" fill="currentColor" />
      <rect x="2" y="11" width="2" height="1" fill="currentColor" />
      <rect x="9" y="11" width="2" height="1" fill="currentColor" />
      <rect x="4" y="12" width="5" height="2" fill="currentColor" />
    </svg>
  )
}

export default function NotFound() {
  return (
    <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <Card className="relative w-full max-w-2xl overflow-hidden border-border/60 bg-card/75 p-6 shadow-xl sm:p-10 glass-card">
        {/* Subtle grid & pixel fish accents */}
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-25" aria-hidden="true" />
        <PixelFish className="pointer-events-none absolute right-6 top-6 h-5 w-8 opacity-70 bob" />
        <PixelFish className="pointer-events-none absolute left-8 bottom-24 hidden h-4 w-6 -scale-x-100 opacity-50 sm:block" />

        <div className="relative flex flex-col items-center text-center">
          {/* Depth badge */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 font-mono text-xs font-semibold tracking-wider text-primary">
            <span className="pulse-ring h-2 w-2 rounded-full bg-primary" />
            <Radio className="h-3.5 w-3.5" />
            SONAR · PROFUNDIDADE -404M
          </div>

          {/* 8-bit 404 + Starfish mascot */}
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:gap-8">
            <h1
              className="text-gradient select-none text-5xl leading-none tracking-widest sm:text-6xl"
              style={{ fontFamily: "'Press Start 2P', monospace" }}
            >
              404
            </h1>
            <div className="flex items-center gap-3">
              <StarfishMascot scale={6} className="bob" />
              <div className="max-w-[190px] rounded-lg border border-border/60 bg-background/85 px-3 py-2 text-left font-mono text-xs text-foreground shadow-sm">
                &quot;Nenhum tesouro nessas coordenadas, mergulhador!&quot;
              </div>
            </div>
          </div>

          <h2 className="mt-6 text-lg font-bold tracking-tight text-foreground sm:text-xl">
            Você alcançou a fossa abissal
          </h2>
          <p className="mt-2 max-w-md text-sm text-muted-foreground">
            A página ou recurso que você tentou acessar não existe ou foi movido para águas mais rasas.
          </p>

          {/* 8-bit ocean-shell log */}
          <div className="term mt-6 w-full text-left">
            <div className="term-bar flex items-center gap-2 border-b border-border/60 bg-background/80 px-3.5 py-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-500" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
              <span className="term-title ml-1 font-mono text-xs text-muted-foreground">
                ocean-shell — sonar-404
              </span>
            </div>
            <div className="p-4 font-mono text-xs leading-relaxed sm:text-sm">
              <div>
                <span className="prompt">$</span> sonar --scan rota-atual
              </div>
              <div className="coral">
                ✖ ERRO 404: sinal perdido no fundo do oceano
              </div>
              <div className="mt-1">
                <span className="prompt">$</span> navegacao --retornar-superficie
              </div>
              <div className="ok">
                ▸ Rota segura encontrada: / <span className="blink-cursor ml-1" />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button asChild size="sm" className="gap-2">
              <Link href="/">
                <Compass className="h-4 w-4" />
                Voltar à superfície
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="gap-2">
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
                Ir para o painel
              </Link>
            </Button>
          </div>
        </div>

        {/* Pixel seabed footer decoration */}
        <div
          className="pointer-events-none relative mt-8 flex items-end justify-between border-t border-dashed border-primary/25 pt-3 text-primary/40"
          aria-hidden="true"
        >
          <div className="flex items-end gap-1.5">
            <span className="h-2 w-2 bg-primary/40" />
            <span className="h-3 w-2 bg-primary/50" />
            <span className="h-1.5 w-2 bg-primary/30" />
          </div>
          <PixelAnchor className="h-5 w-5 text-primary/60" />
          <div className="flex items-end gap-1.5">
            <span className="h-1.5 w-2 bg-primary/30" />
            <span className="h-3 w-2 bg-primary/50" />
            <span className="h-2 w-2 bg-primary/40" />
          </div>
        </div>
      </Card>
    </main>
  )
}
