"use client"

import type React from "react"

import type { TamagotchiState } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"

interface SettingsInterfaceProps {
  tamagotchi: TamagotchiState
  onUpdate: (updates: Partial<TamagotchiState>) => void
  onReset: () => void
}

interface SaveSlot {
  id: number
  name: string
  data: TamagotchiState
  timestamp: number
}

interface GameStats {
  totalPlayTime: number
  gamesPlayed: number
  coinsEarned: number
  itemsBought: number
  maxLevel: number
  achievements: string[]
}

export function SettingsInterface({ tamagotchi, onUpdate, onReset }: SettingsInterfaceProps) {
  const { toast } = useToast()
  const [showConfirmReset, setShowConfirmReset] = useState(false)
  const [exportData, setExportData] = useState("")

  const saveSlots = [1, 2, 3]

  const getGameStats = (): GameStats => {
    const saved = localStorage.getItem("tamagotchi-stats")
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (error) {
        console.log("[v0] Error loading stats:", error)
      }
    }
    return {
      totalPlayTime: 0,
      gamesPlayed: 0,
      coinsEarned: 0,
      itemsBought: 0,
      maxLevel: tamagotchi.level,
      achievements: [],
    }
  }

  const updateStats = (updates: Partial<GameStats>) => {
    const currentStats = getGameStats()
    const newStats = { ...currentStats, ...updates }
    localStorage.setItem("tamagotchi-stats", JSON.stringify(newStats))
  }

  const saveToSlot = (slotId: number) => {
    const slotKey = `tamagotchi-save-${slotId}`
    const saveData: SaveSlot = {
      id: slotId,
      name: `Save ${slotId} - Nv.${tamagotchi.level}`,
      data: tamagotchi,
      timestamp: Date.now(),
    }

    localStorage.setItem(slotKey, JSON.stringify(saveData))
    toast({
      title: "Jogo salvo!",
      description: `Progresso salvo no slot ${slotId}`,
    })
  }

  const loadFromSlot = (slotId: number) => {
    const slotKey = `tamagotchi-save-${slotId}`
    const saved = localStorage.getItem(slotKey)

    if (saved) {
      try {
        const saveData: SaveSlot = JSON.parse(saved)
        onUpdate(saveData.data)
        toast({
          title: "Jogo carregado!",
          description: `Progresso do slot ${slotId} carregado`,
        })
      } catch (error) {
        toast({
          title: "Erro ao carregar",
          description: "Não foi possível carregar o save",
          variant: "destructive",
        })
      }
    } else {
      toast({
        title: "Slot vazio",
        description: `Não há save no slot ${slotId}`,
        variant: "destructive",
      })
    }
  }

  const getSaveSlotInfo = (slotId: number): SaveSlot | null => {
    const slotKey = `tamagotchi-save-${slotId}`
    const saved = localStorage.getItem(slotKey)

    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (error) {
        return null
      }
    }
    return null
  }

  const exportGameData = () => {
    const gameData = {
      tamagotchi,
      stats: getGameStats(),
      timestamp: Date.now(),
      version: "1.0",
    }

    const dataString = JSON.stringify(gameData, null, 2)
    setExportData(dataString)

    // Create downloadable file
    const blob = new Blob([dataString], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `tamagotchi-backup-${new Date().toISOString().split("T")[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: "Dados exportados!",
      description: "Backup do seu Tamagotchi foi baixado",
    })
  }

  const importGameData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string)
        if (data.tamagotchi && data.version) {
          onUpdate(data.tamagotchi)
          if (data.stats) {
            localStorage.setItem("tamagotchi-stats", JSON.stringify(data.stats))
          }
          toast({
            title: "Dados importados!",
            description: "Backup restaurado com sucesso",
          })
        } else {
          throw new Error("Invalid file format")
        }
      } catch (error) {
        toast({
          title: "Erro na importação",
          description: "Arquivo inválido ou corrompido",
          variant: "destructive",
        })
      }
    }
    reader.readAsText(file)
  }

  const resetGame = () => {
    onReset()
    localStorage.removeItem("tamagotchi-state")
    localStorage.removeItem("tamagotchi-stats")
    setShowConfirmReset(false)
    toast({
      title: "Jogo resetado!",
      description: "Seu Tamagotchi foi reiniciado",
    })
  }

  const clearAllSaves = () => {
    saveSlots.forEach((slot) => {
      localStorage.removeItem(`tamagotchi-save-${slot}`)
    })
    toast({
      title: "Saves removidos!",
      description: "Todos os slots de save foram limpos",
    })
  }

  const stats = getGameStats()

  return (
    <div className="space-y-4">
      {/* Game Statistics */}
      <Card className="p-4 bg-card/80 backdrop-blur-sm">
        <h3 className="font-bold text-lg mb-3 text-primary flex items-center gap-2">📊 Estatísticas</h3>
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">{tamagotchi.level}</div>
            <div className="text-xs text-muted-foreground">Nível Atual</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-secondary">{tamagotchi.coins}</div>
            <div className="text-xs text-muted-foreground">Moedas</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.gamesPlayed}</div>
            <div className="text-xs text-muted-foreground">Jogos Jogados</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{tamagotchi.inventory.length}</div>
            <div className="text-xs text-muted-foreground">Itens no Inventário</div>
          </div>
        </div>
      </Card>

      {/* Save Slots */}
      <Card className="p-4 bg-card/80 backdrop-blur-sm">
        <h3 className="font-bold text-lg mb-3 text-primary flex items-center gap-2">💾 Slots de Save</h3>
        <div className="space-y-3">
          {saveSlots.map((slotId) => {
            const slotInfo = getSaveSlotInfo(slotId)
            return (
              <div key={slotId} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                <div>
                  <h4 className="font-medium">Slot {slotId}</h4>
                  {slotInfo ? (
                    <div className="text-sm text-muted-foreground">
                      Nv.{slotInfo.data.level} - {new Date(slotInfo.timestamp).toLocaleDateString()}
                    </div>
                  ) : (
                    <div className="text-sm text-muted-foreground">Vazio</div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => saveToSlot(slotId)}>
                    Salvar
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => loadFromSlot(slotId)} disabled={!slotInfo}>
                    Carregar
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
        <Button variant="destructive" size="sm" onClick={clearAllSaves} className="w-full mt-3">
          Limpar Todos os Saves
        </Button>
      </Card>

      {/* Backup & Restore */}
      <Card className="p-4 bg-card/80 backdrop-blur-sm">
        <h3 className="font-bold text-lg mb-3 text-primary flex items-center gap-2">🔄 Backup & Restauração</h3>
        <div className="space-y-3">
          <Button onClick={exportGameData} className="w-full">
            📤 Exportar Dados
          </Button>
          <div>
            <input type="file" accept=".json" onChange={importGameData} className="hidden" id="import-file" />
            <Button asChild className="w-full bg-transparent" variant="outline">
              <label htmlFor="import-file" className="cursor-pointer">
                📥 Importar Dados
              </label>
            </Button>
          </div>
        </div>
      </Card>

      {/* Achievements */}
      <Card className="p-4 bg-card/80 backdrop-blur-sm">
        <h3 className="font-bold text-lg mb-3 text-primary flex items-center gap-2">🏆 Conquistas</h3>
        <div className="grid grid-cols-1 gap-2">
          <div className="flex items-center justify-between p-2 bg-muted/20 rounded">
            <span className="text-sm">Primeiro Nível</span>
            <Badge variant={tamagotchi.level >= 1 ? "default" : "secondary"}>
              {tamagotchi.level >= 1 ? "✅" : "❌"}
            </Badge>
          </div>
          <div className="flex items-center justify-between p-2 bg-muted/20 rounded">
            <span className="text-sm">Colecionador (10 itens)</span>
            <Badge variant={tamagotchi.inventory.length >= 10 ? "default" : "secondary"}>
              {tamagotchi.inventory.length >= 10 ? "✅" : "❌"}
            </Badge>
          </div>
          <div className="flex items-center justify-between p-2 bg-muted/20 rounded">
            <span className="text-sm">Rico (500 moedas)</span>
            <Badge variant={tamagotchi.coins >= 500 ? "default" : "secondary"}>
              {tamagotchi.coins >= 500 ? "✅" : "❌"}
            </Badge>
          </div>
          <div className="flex items-center justify-between p-2 bg-muted/20 rounded">
            <span className="text-sm">Mestre (Nível 10)</span>
            <Badge variant={tamagotchi.level >= 10 ? "default" : "secondary"}>
              {tamagotchi.level >= 10 ? "✅" : "❌"}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Reset Game */}
      <Card className="p-4 bg-red-50 border-red-200">
        <h3 className="font-bold text-lg mb-3 text-red-700 flex items-center gap-2">⚠️ Zona de Perigo</h3>
        {!showConfirmReset ? (
          <Button variant="destructive" onClick={() => setShowConfirmReset(true)} className="w-full">
            Resetar Jogo
          </Button>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-red-600">
              Tem certeza? Esta ação não pode ser desfeita e todos os dados serão perdidos.
            </p>
            <div className="flex gap-2">
              <Button variant="destructive" onClick={resetGame} className="flex-1">
                Sim, Resetar
              </Button>
              <Button variant="outline" onClick={() => setShowConfirmReset(false)} className="flex-1">
                Cancelar
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
