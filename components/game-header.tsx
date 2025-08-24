"use client"

import type { TamagotchiState } from "@/app/page"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface GameHeaderProps {
  tamagotchi: TamagotchiState
}

export function GameHeader({ tamagotchi }: GameHeaderProps) {
  const getStatusBadge = () => {
    if (!tamagotchi.isAlive) {
      return <Badge variant="destructive">Crítico</Badge>
    }

    const avgStatus = (tamagotchi.hunger + tamagotchi.hygiene + tamagotchi.energy + tamagotchi.happiness) / 4

    if (avgStatus >= 80) return <Badge className="bg-green-500">Excelente</Badge>
    if (avgStatus >= 60) return <Badge className="bg-blue-500">Bom</Badge>
    if (avgStatus >= 40) return <Badge className="bg-yellow-500">Regular</Badge>
    return <Badge variant="destructive">Baixo</Badge>
  }

  return (
    <Card className="mb-6 p-4 bg-primary/10 border-primary/20">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary">Meu Tamagotchi</h1>
          <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground">
              {tamagotchi.isAlive ? "Cuidando com carinho" : "Precisa de cuidados!"}
            </p>
            {getStatusBadge()}
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center space-x-1 text-lg font-bold text-secondary">
            <span>🪙</span>
            <span>{tamagotchi.coins}</span>
          </div>
          <p className="text-xs text-muted-foreground">moedas</p>
          <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
            <span>Auto-save ativo</span>
          </div>
        </div>
      </div>
    </Card>
  )
}
