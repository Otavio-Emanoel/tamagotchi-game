"use client"

import type { TamagotchiState } from "@/app/page"
import { Card } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"

interface StatusDashboardProps {
  tamagotchi: TamagotchiState
}

export function StatusDashboard({ tamagotchi }: StatusDashboardProps) {
  const getStatusLevel = (value: number) => {
    if (value >= 80) return { level: "Excelente", color: "bg-green-500" }
    if (value >= 60) return { level: "Bom", color: "bg-blue-500" }
    if (value >= 40) return { level: "Regular", color: "bg-yellow-500" }
    if (value >= 20) return { level: "Baixo", color: "bg-orange-500" }
    return { level: "Crítico", color: "bg-red-500" }
  }

  const getOverallHealth = () => {
    const average = (tamagotchi.hunger + tamagotchi.hygiene + tamagotchi.energy + tamagotchi.happiness) / 4
    return getStatusLevel(average)
  }

  const getTimeUntilNextLevel = () => {
    const expNeeded = 100 - tamagotchi.experience
    return expNeeded
  }

  const statusItems = [
    {
      label: "Fome",
      value: tamagotchi.hunger,
      icon: "🍽️",
      description: "Nível de saciedade do seu Tamagotchi",
    },
    {
      label: "Higiene",
      value: tamagotchi.hygiene,
      icon: "🛁",
      description: "Quão limpo está seu Tamagotchi",
    },
    {
      label: "Energia",
      value: tamagotchi.energy,
      icon: "⚡",
      description: "Nível de energia e disposição",
    },
    {
      label: "Felicidade",
      value: tamagotchi.happiness,
      icon: "😊",
      description: "Humor e satisfação geral",
    },
  ]

  const overallHealth = getOverallHealth()

  return (
    <div className="space-y-4">
      {/* Overall Status Card */}
      <Card className="p-4 bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-lg text-primary">Status Geral</h3>
            <Badge variant="secondary" className={`${overallHealth.color} text-white`}>
              {overallHealth.level}
            </Badge>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-primary">Nv.{tamagotchi.level}</div>
            <div className="text-xs text-muted-foreground">{getTimeUntilNextLevel()} XP para próximo nível</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Experiência</span>
            <span>{tamagotchi.experience}/100 XP</span>
          </div>
          <Progress value={tamagotchi.experience} className="h-2" />
        </div>
      </Card>

      {/* Detailed Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {statusItems.map((item) => {
          const status = getStatusLevel(item.value)
          return (
            <Card key={item.label} className="p-4 bg-card/80 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{item.icon}</span>
                  <div>
                    <h4 className="font-medium">{item.label}</h4>
                    <Badge variant="outline" className={`text-xs ${status.color} text-white border-none`}>
                      {status.level}
                    </Badge>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">{item.value}%</div>
                </div>
              </div>

              <Progress value={item.value} className="h-2 mb-2" />
              <p className="text-xs text-muted-foreground">{item.description}</p>
            </Card>
          )
        })}
      </div>

      {/* Health Alerts */}
      {(tamagotchi.hunger < 30 || tamagotchi.hygiene < 30 || tamagotchi.energy < 30 || tamagotchi.happiness < 30) && (
        <Card className="p-4 bg-red-50 border-red-200">
          <h4 className="font-bold text-red-700 mb-2 flex items-center gap-2">
            <span>⚠️</span>
            Atenção Necessária!
          </h4>
          <div className="space-y-1 text-sm text-red-600">
            {tamagotchi.hunger < 30 && <p>• Seu Tamagotchi está com muita fome!</p>}
            {tamagotchi.hygiene < 30 && <p>• Seu Tamagotchi precisa de um banho!</p>}
            {tamagotchi.energy < 30 && <p>• Seu Tamagotchi está muito cansado!</p>}
            {tamagotchi.happiness < 30 && <p>• Seu Tamagotchi está triste!</p>}
          </div>
        </Card>
      )}
    </div>
  )
}
