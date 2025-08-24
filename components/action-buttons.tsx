"use client"

import type { TamagotchiState } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"

interface ActionButtonsProps {
  tamagotchi: TamagotchiState
  onUpdate: (updates: Partial<TamagotchiState>) => void
}

export function ActionButtons({ tamagotchi, onUpdate }: ActionButtonsProps) {
  const { toast } = useToast()

  const feedTamagotchi = () => {
    if (tamagotchi.hunger >= 95) {
      toast({
        title: "Não estou com fome!",
        description: "Seu Tamagotchi já está bem alimentado.",
      })
      return
    }

    const hungerIncrease = Math.min(25, 100 - tamagotchi.hunger)
    const experienceGain = 5

    onUpdate({
      hunger: Math.min(100, tamagotchi.hunger + hungerIncrease),
      experience: Math.min(100, tamagotchi.experience + experienceGain),
      lastFed: Date.now(),
    })

    toast({
      title: "Que delícia!",
      description: `Fome aumentou em ${hungerIncrease}% (+${experienceGain} XP)`,
    })
  }

  const batheTamagotchi = () => {
    if (tamagotchi.hygiene >= 95) {
      toast({
        title: "Já estou limpo!",
        description: "Seu Tamagotchi já está bem limpo.",
      })
      return
    }

    const hygieneIncrease = Math.min(30, 100 - tamagotchi.hygiene)
    const experienceGain = 5

    onUpdate({
      hygiene: Math.min(100, tamagotchi.hygiene + hygieneIncrease),
      experience: Math.min(100, tamagotchi.experience + experienceGain),
      lastBathed: Date.now(),
    })

    toast({
      title: "Que banho refrescante!",
      description: `Higiene aumentou em ${hygieneIncrease}% (+${experienceGain} XP)`,
    })
  }

  const playWithTamagotchi = () => {
    if (tamagotchi.happiness >= 95) {
      toast({
        title: "Estou muito feliz!",
        description: "Seu Tamagotchi já está radiante de felicidade.",
      })
      return
    }

    const happinessIncrease = Math.min(20, 100 - tamagotchi.happiness)
    const experienceGain = 8
    const coinsEarned = Math.floor(Math.random() * 10) + 5

    onUpdate({
      happiness: Math.min(100, tamagotchi.happiness + happinessIncrease),
      experience: Math.min(100, tamagotchi.experience + experienceGain),
      coins: tamagotchi.coins + coinsEarned,
      lastPlayed: Date.now(),
    })

    toast({
      title: "Que divertido!",
      description: `Felicidade +${happinessIncrease}%, +${experienceGain} XP, +${coinsEarned} moedas!`,
    })
  }

  const sleepTamagotchi = () => {
    if (tamagotchi.energy >= 95) {
      toast({
        title: "Não estou cansado!",
        description: "Seu Tamagotchi está cheio de energia.",
      })
      return
    }

    const energyIncrease = Math.min(40, 100 - tamagotchi.energy)
    const experienceGain = 3

    onUpdate({
      energy: Math.min(100, tamagotchi.energy + energyIncrease),
      experience: Math.min(100, tamagotchi.experience + experienceGain),
      lastSlept: Date.now(),
    })

    toast({
      title: "Que soneca gostosa!",
      description: `Energia aumentou em ${energyIncrease}% (+${experienceGain} XP)`,
    })
  }

  const actionButtons = [
    {
      label: "Alimentar",
      icon: "🍽️",
      action: feedTamagotchi,
      disabled: tamagotchi.hunger >= 95,
      variant: "default" as const,
    },
    {
      label: "Banho",
      icon: "🛁",
      action: batheTamagotchi,
      disabled: tamagotchi.hygiene >= 95,
      variant: "secondary" as const,
    },
    {
      label: "Brincar",
      icon: "🎾",
      action: playWithTamagotchi,
      disabled: tamagotchi.happiness >= 95,
      variant: "default" as const,
    },
    {
      label: "Dormir",
      icon: "💤",
      action: sleepTamagotchi,
      disabled: tamagotchi.energy >= 95,
      variant: "secondary" as const,
    },
  ]

  return (
    <Card className="p-4 bg-card/80 backdrop-blur-sm">
      <div className="grid grid-cols-2 gap-3">
        {actionButtons.map((button) => (
          <Button
            key={button.label}
            variant={button.variant}
            size="lg"
            onClick={button.action}
            disabled={button.disabled || !tamagotchi.isAlive}
            className="flex flex-col items-center space-y-1 h-auto py-4 text-sm font-medium"
          >
            <span className="text-2xl">{button.icon}</span>
            <span>{button.label}</span>
          </Button>
        ))}
      </div>
    </Card>
  )
}
