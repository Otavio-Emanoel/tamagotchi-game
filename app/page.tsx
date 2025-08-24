"use client"

import { useState, useEffect } from "react"
import { TamagotchiCharacter } from "@/components/tamagotchi-character"
import { StatusDashboard } from "@/components/status-dashboard"
import { CareInterface } from "@/components/care-interface"
import { GameHeader } from "@/components/game-header"
import { ShopInterface } from "@/components/shop-interface"
import { InventoryInterface } from "@/components/inventory-interface"
import { MinigamesInterface } from "@/components/minigames-interface"
import { SettingsInterface } from "@/components/settings-interface"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export interface InventoryItem {
  id: string
  name: string
  icon: string
  type: "outfit" | "food" | "toy" | "decoration"
  rarity: "common" | "rare" | "epic" | "legendary"
  quantity: number
  effect?: {
    hunger?: number
    hygiene?: number
    energy?: number
    happiness?: number
    experience?: number
  }
}

export interface TamagotchiState {
  hunger: number
  hygiene: number
  energy: number
  happiness: number
  coins: number
  level: number
  experience: number
  lastFed: number
  lastBathed: number
  lastSlept: number
  lastPlayed: number
  isAlive: boolean
  mood: "happy" | "sad" | "tired" | "hungry" | "dirty" | "excited"
  outfit: string
  inventory: InventoryItem[]
  equippedItems: {
    outfit: string
    accessory?: string
    toy?: string
  }
}

const INITIAL_STATE: TamagotchiState = {
  hunger: 80,
  hygiene: 80,
  energy: 80,
  happiness: 80,
  coins: 100,
  level: 1,
  experience: 0,
  lastFed: Date.now(),
  lastBathed: Date.now(),
  lastSlept: Date.now(),
  lastPlayed: Date.now(),
  isAlive: true,
  mood: "happy",
  outfit: "default",
  inventory: [],
  equippedItems: {
    outfit: "default",
  },
}

export default function TamagotchiGame() {
  const [tamagotchi, setTamagotchi] = useState<TamagotchiState>(INITIAL_STATE)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const loadSavedState = () => {
      try {
        const saved = localStorage.getItem("tamagotchi-state")
        if (saved) {
          const parsedState = JSON.parse(saved)
          // Validate the loaded state has required properties
          if (parsedState && typeof parsedState === "object" && "hunger" in parsedState) {
            setTamagotchi({ ...INITIAL_STATE, ...parsedState })
          } else {
            console.log("[v0] Invalid saved state, using initial state")
          }
        }
      } catch (error) {
        console.log("[v0] Error loading saved state:", error)
        // Clear corrupted data
        localStorage.removeItem("tamagotchi-state")
      }
      setIsLoaded(true)
    }

    loadSavedState()
  }, [])

  useEffect(() => {
    if (isLoaded) {
      try {
        // Create backup before saving new state
        const currentSave = localStorage.getItem("tamagotchi-state")
        if (currentSave) {
          localStorage.setItem("tamagotchi-state-backup", currentSave)
        }

        // Save new state
        localStorage.setItem("tamagotchi-state", JSON.stringify(tamagotchi))

        // Update play time statistics
        const stats = JSON.parse(localStorage.getItem("tamagotchi-stats") || '{"totalPlayTime": 0}')
        stats.totalPlayTime = (stats.totalPlayTime || 0) + 1
        localStorage.setItem("tamagotchi-stats", JSON.stringify(stats))
      } catch (error) {
        console.log("[v0] Error saving state:", error)
      }
    }
  }, [tamagotchi, isLoaded])

  useEffect(() => {
    if (tamagotchi.experience >= 100) {
      const newLevel = tamagotchi.level + 1
      const overflowExp = tamagotchi.experience - 100

      setTamagotchi((prev) => ({
        ...prev,
        level: newLevel,
        experience: Math.min(99, overflowExp), // Cap overflow at 99
        coins: prev.coins + newLevel * 10, // Level up bonus
      }))
    }
  }, [tamagotchi.experience])

  // Automatic stat decay over time
  useEffect(() => {
    const interval = setInterval(() => {
      setTamagotchi((prev) => {
        const now = Date.now()
        const timeSinceLastFed = now - prev.lastFed
        const timeSinceLastBathed = now - prev.lastBathed
        const timeSinceLastSlept = now - prev.lastSlept
        const timeSinceLastPlayed = now - prev.lastPlayed

        // Decay rates (per minute)
        const hungerDecay = Math.floor(timeSinceLastFed / (1000 * 60)) * 2
        const hygieneDecay = Math.floor(timeSinceLastBathed / (1000 * 60)) * 1
        const energyDecay = Math.floor(timeSinceLastSlept / (1000 * 60)) * 1.5
        const happinessDecay = Math.floor(timeSinceLastPlayed / (1000 * 60)) * 1

        const newHunger = Math.max(0, prev.hunger - hungerDecay)
        const newHygiene = Math.max(0, prev.hygiene - hygieneDecay)
        const newEnergy = Math.max(0, prev.energy - energyDecay)
        const newHappiness = Math.max(0, prev.happiness - happinessDecay)

        // Determine mood based on stats
        let newMood: TamagotchiState["mood"] = "happy"
        if (newHunger < 30) newMood = "hungry"
        else if (newHygiene < 30) newMood = "dirty"
        else if (newEnergy < 30) newMood = "tired"
        else if (newHappiness < 30) newMood = "sad"
        else if (newHappiness > 80) newMood = "excited"

        // Check if Tamagotchi is still alive
        const isAlive = newHunger > 0 && newHygiene > 0 && newEnergy > 0

        return {
          ...prev,
          hunger: newHunger,
          hygiene: newHygiene,
          energy: newEnergy,
          happiness: newHappiness,
          mood: newMood,
          isAlive,
        }
      })
    }, 30000) // Update every 30 seconds

    return () => clearInterval(interval)
  }, [])

  const updateTamagotchi = (updates: Partial<TamagotchiState>) => {
    setTamagotchi((prev) => ({ ...prev, ...updates }))
  }

  const resetTamagotchi = () => {
    setTamagotchi(INITIAL_STATE)
  }

  const addToInventory = (item: Omit<InventoryItem, "quantity">, quantity = 1) => {
    setTamagotchi((prev) => {
      const existingItem = prev.inventory.find((i) => i.id === item.id)
      if (existingItem) {
        return {
          ...prev,
          inventory: prev.inventory.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i)),
        }
      } else {
        return {
          ...prev,
          inventory: [...prev.inventory, { ...item, quantity }],
        }
      }
    })
  }

  const removeFromInventory = (itemId: string, quantity = 1) => {
    setTamagotchi((prev) => ({
      ...prev,
      inventory: prev.inventory
        .map((item) => (item.id === itemId ? { ...item, quantity: Math.max(0, item.quantity - quantity) } : item))
        .filter((item) => item.quantity > 0),
    }))
  }

  const equipItem = (itemId: string, slot: keyof TamagotchiState["equippedItems"]) => {
    const item = tamagotchi.inventory.find((i) => i.id === itemId)
    if (!item) return

    setTamagotchi((prev) => ({
      ...prev,
      equippedItems: {
        ...prev.equippedItems,
        [slot]: itemId,
      },
      outfit: slot === "outfit" ? itemId : prev.outfit,
    }))
  }

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-100 to-pink-100 flex items-center justify-center">
        <div className="animate-pulse text-2xl font-bold text-primary">Carregando seu Tamagotchi...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-100 via-pink-50 to-blue-100">
      <div className="container mx-auto px-4 py-6 max-w-4xl">
        <GameHeader tamagotchi={tamagotchi} />

        <Card className="mb-6 p-6 bg-card/80 backdrop-blur-sm border-2 border-primary/20">
          <TamagotchiCharacter tamagotchi={tamagotchi} />
        </Card>

        <Tabs defaultValue="status" className="space-y-4">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="status">Status</TabsTrigger>
            <TabsTrigger value="care">Cuidados</TabsTrigger>
            <TabsTrigger value="games">Jogos</TabsTrigger>
            <TabsTrigger value="shop">Loja</TabsTrigger>
            <TabsTrigger value="inventory">Inventário</TabsTrigger>
            <TabsTrigger value="settings">Config</TabsTrigger>
          </TabsList>

          <TabsContent value="status">
            <StatusDashboard tamagotchi={tamagotchi} />
          </TabsContent>

          <TabsContent value="care">
            <CareInterface tamagotchi={tamagotchi} onUpdate={updateTamagotchi} />
          </TabsContent>

          <TabsContent value="games">
            <MinigamesInterface tamagotchi={tamagotchi} onUpdate={updateTamagotchi} />
          </TabsContent>

          <TabsContent value="shop">
            <ShopInterface tamagotchi={tamagotchi} onUpdate={updateTamagotchi} onPurchase={addToInventory} />
          </TabsContent>

          <TabsContent value="inventory">
            <InventoryInterface
              tamagotchi={tamagotchi}
              onUpdate={updateTamagotchi}
              onUseItem={removeFromInventory}
              onEquipItem={equipItem}
            />
          </TabsContent>

          <TabsContent value="settings">
            <SettingsInterface tamagotchi={tamagotchi} onUpdate={updateTamagotchi} onReset={resetTamagotchi} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
