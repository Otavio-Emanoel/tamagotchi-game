"use client"

import type { TamagotchiState } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"

interface CareInterfaceProps {
  tamagotchi: TamagotchiState
  onUpdate: (updates: Partial<TamagotchiState>) => void
}

interface CareAction {
  id: string
  label: string
  icon: string
  description: string
  cost: number
  effect: {
    hunger?: number
    hygiene?: number
    energy?: number
    happiness?: number
    experience: number
  }
  cooldown: number
  lastUsed?: number
}

export function CareInterface({ tamagotchi, onUpdate }: CareInterfaceProps) {
  const { toast } = useToast()
  const [selectedAction, setSelectedAction] = useState<string | null>(null)

  const careActions: CareAction[] = [
    {
      id: "feed-basic",
      label: "Comida Básica",
      icon: "🍞",
      description: "Alimenta seu Tamagotchi com comida simples",
      cost: 0,
      effect: { hunger: 20, experience: 3 },
      cooldown: 30000, // 30 seconds
    },
    {
      id: "feed-premium",
      label: "Comida Premium",
      icon: "🍰",
      description: "Deliciosa comida que aumenta felicidade também",
      cost: 10,
      effect: { hunger: 35, happiness: 15, experience: 8 },
      cooldown: 60000, // 1 minute
    },
    {
      id: "bath-quick",
      label: "Banho Rápido",
      icon: "🚿",
      description: "Um banho básico para manter a higiene",
      cost: 0,
      effect: { hygiene: 25, experience: 3 },
      cooldown: 45000, // 45 seconds
    },
    {
      id: "bath-spa",
      label: "Banho de Spa",
      icon: "🛁",
      description: "Banho relaxante que também restaura energia",
      cost: 15,
      effect: { hygiene: 40, energy: 20, happiness: 10, experience: 10 },
      cooldown: 120000, // 2 minutes
    },
    {
      id: "play-ball",
      label: "Brincar com Bola",
      icon: "⚽",
      description: "Jogo ativo que aumenta felicidade e gasta energia",
      cost: 0,
      effect: { happiness: 25, energy: -10, experience: 5 },
      cooldown: 30000,
    },
    {
      id: "play-puzzle",
      label: "Quebra-cabeça",
      icon: "🧩",
      description: "Jogo mental que desenvolve inteligência",
      cost: 5,
      effect: { happiness: 15, experience: 12 },
      cooldown: 60000,
    },
    {
      id: "sleep-nap",
      label: "Cochilo",
      icon: "😴",
      description: "Uma soneca rápida para recuperar energia",
      cost: 0,
      effect: { energy: 30, experience: 2 },
      cooldown: 90000, // 1.5 minutes
    },
    {
      id: "sleep-deep",
      label: "Sono Profundo",
      icon: "💤",
      description: "Sono reparador que restaura completamente a energia",
      cost: 8,
      effect: { energy: 50, hygiene: 10, experience: 6 },
      cooldown: 180000, // 3 minutes
    },
    {
      id: "medicine",
      label: "Medicina",
      icon: "💊",
      description: "Cura doenças e melhora todos os status",
      cost: 25,
      effect: { hunger: 10, hygiene: 15, energy: 15, happiness: 10, experience: 5 },
      cooldown: 300000, // 5 minutes
    },
  ]

  const canUseAction = (action: CareAction) => {
    if (tamagotchi.coins < action.cost) return false
    if (!tamagotchi.isAlive) return false

    const lastUsed = action.lastUsed || 0
    const timeSinceLastUse = Date.now() - lastUsed
    return timeSinceLastUse >= action.cooldown
  }

  const getCooldownRemaining = (action: CareAction) => {
    const lastUsed = action.lastUsed || 0
    const timeSinceLastUse = Date.now() - lastUsed
    const remaining = Math.max(0, action.cooldown - timeSinceLastUse)
    return Math.ceil(remaining / 1000) // Convert to seconds
  }

  const executeAction = (action: CareAction) => {
    if (!canUseAction(action)) return

    const updates: Partial<TamagotchiState> = {
      coins: tamagotchi.coins - action.cost,
      experience: Math.min(100, tamagotchi.experience + action.effect.experience),
    }

    // Apply stat changes
    if (action.effect.hunger) {
      updates.hunger = Math.min(100, Math.max(0, tamagotchi.hunger + action.effect.hunger))
    }
    if (action.effect.hygiene) {
      updates.hygiene = Math.min(100, Math.max(0, tamagotchi.hygiene + action.effect.hygiene))
    }
    if (action.effect.energy) {
      updates.energy = Math.min(100, Math.max(0, tamagotchi.energy + action.effect.energy))
    }
    if (action.effect.happiness) {
      updates.happiness = Math.min(100, Math.max(0, tamagotchi.happiness + action.effect.happiness))
    }

    // Update last used time for this action
    action.lastUsed = Date.now()

    onUpdate(updates)

    toast({
      title: `${action.label} realizada!`,
      description: action.description,
    })

    setSelectedAction(null)
  }

  const getActionsByCategory = () => {
    return {
      food: careActions.filter((a) => a.id.startsWith("feed")),
      hygiene: careActions.filter((a) => a.id.startsWith("bath")),
      play: careActions.filter((a) => a.id.startsWith("play")),
      rest: careActions.filter((a) => a.id.startsWith("sleep")),
      health: careActions.filter((a) => a.id === "medicine"),
    }
  }

  const categories = getActionsByCategory()

  return (
    <div className="space-y-4">
      {/* Care Categories */}
      {Object.entries(categories).map(([category, actions]) => (
        <Card key={category} className="p-4 bg-card/80 backdrop-blur-sm">
          <h3 className="font-bold text-lg mb-3 text-primary capitalize flex items-center gap-2">
            {category === "food" && "🍽️ Alimentação"}
            {category === "hygiene" && "🛁 Higiene"}
            {category === "play" && "🎮 Diversão"}
            {category === "rest" && "💤 Descanso"}
            {category === "health" && "💊 Saúde"}
          </h3>

          <div className="grid grid-cols-1 gap-3">
            {actions.map((action) => {
              const canUse = canUseAction(action)
              const cooldownRemaining = getCooldownRemaining(action)

              return (
                <div
                  key={action.id}
                  className={`
                    p-3 rounded-lg border-2 transition-all cursor-pointer
                    ${
                      selectedAction === action.id
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }
                    ${!canUse ? "opacity-50" : ""}
                  `}
                  onClick={() => canUse && setSelectedAction(action.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{action.icon}</span>
                      <div>
                        <h4 className="font-medium">{action.label}</h4>
                        <p className="text-xs text-muted-foreground">{action.description}</p>
                      </div>
                    </div>

                    <div className="text-right">
                      {action.cost > 0 && (
                        <div className="flex items-center gap-1 text-sm">
                          <span>🪙</span>
                          <span className={tamagotchi.coins < action.cost ? "text-red-500" : ""}>{action.cost}</span>
                        </div>
                      )}

                      {cooldownRemaining > 0 && (
                        <div className="text-xs text-muted-foreground">{cooldownRemaining}s</div>
                      )}
                    </div>
                  </div>

                  {/* Action effects preview */}
                  {selectedAction === action.id && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        {action.effect.hunger && (
                          <div className="flex items-center gap-1">
                            <span>🍽️</span>
                            <span className="text-green-600">+{action.effect.hunger}%</span>
                          </div>
                        )}
                        {action.effect.hygiene && (
                          <div className="flex items-center gap-1">
                            <span>🛁</span>
                            <span className="text-blue-600">+{action.effect.hygiene}%</span>
                          </div>
                        )}
                        {action.effect.energy && (
                          <div className="flex items-center gap-1">
                            <span>⚡</span>
                            <span className={action.effect.energy > 0 ? "text-purple-600" : "text-red-600"}>
                              {action.effect.energy > 0 ? "+" : ""}
                              {action.effect.energy}%
                            </span>
                          </div>
                        )}
                        {action.effect.happiness && (
                          <div className="flex items-center gap-1">
                            <span>😊</span>
                            <span className="text-pink-600">+{action.effect.happiness}%</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <span>⭐</span>
                          <span className="text-primary">+{action.effect.experience} XP</span>
                        </div>
                      </div>

                      <Button
                        onClick={() => executeAction(action)}
                        disabled={!canUse}
                        className="w-full mt-3"
                        size="sm"
                      >
                        {canUse ? "Executar Ação" : "Não Disponível"}
                      </Button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </Card>
      ))}
    </div>
  )
}
