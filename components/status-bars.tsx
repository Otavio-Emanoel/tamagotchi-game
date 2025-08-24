"use client"

import type { TamagotchiState } from "@/app/page"
import { Progress } from "@/components/ui/progress"
import { Card } from "@/components/ui/card"

interface StatusBarsProps {
  tamagotchi: TamagotchiState
}

export function StatusBars({ tamagotchi }: StatusBarsProps) {
  const getStatusColor = (value: number) => {
    if (value >= 70) return "bg-green-500"
    if (value >= 40) return "bg-yellow-500"
    return "bg-red-500"
  }

  const statusItems = [
    { label: "Fome", value: tamagotchi.hunger, icon: "🍽️", color: "text-orange-600" },
    { label: "Higiene", value: tamagotchi.hygiene, icon: "🛁", color: "text-blue-600" },
    { label: "Energia", value: tamagotchi.energy, icon: "⚡", color: "text-purple-600" },
    { label: "Felicidade", value: tamagotchi.happiness, icon: "😊", color: "text-pink-600" },
  ]

  return (
    <Card className="mb-6 p-4 bg-card/80 backdrop-blur-sm">
      <div className="space-y-4">
        {statusItems.map((item) => (
          <div key={item.label} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-lg">{item.icon}</span>
                <span className={`font-medium ${item.color}`}>{item.label}</span>
              </div>
              <span className="text-sm font-bold">{item.value}%</span>
            </div>
            <Progress value={item.value} className="h-2" />
          </div>
        ))}

        {/* Experience bar */}
        <div className="pt-2 border-t border-border">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              <span className="text-lg">⭐</span>
              <span className="font-medium text-primary">Experiência</span>
            </div>
            <span className="text-sm font-bold">{tamagotchi.experience}/100</span>
          </div>
          <Progress value={tamagotchi.experience} className="h-2" />
        </div>
      </div>
    </Card>
  )
}
