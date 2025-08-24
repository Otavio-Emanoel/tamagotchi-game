"use client"

import type { TamagotchiState, InventoryItem } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"

interface InventoryInterfaceProps {
  tamagotchi: TamagotchiState
  onUpdate: (updates: Partial<TamagotchiState>) => void
  onUseItem: (itemId: string, quantity?: number) => void
  onEquipItem: (itemId: string, slot: keyof TamagotchiState["equippedItems"]) => void
}

export function InventoryInterface({ tamagotchi, onUpdate, onUseItem, onEquipItem }: InventoryInterfaceProps) {
  const { toast } = useToast()
  const [selectedCategory, setSelectedCategory] = useState<"all" | "outfit" | "food" | "toy" | "decoration">("all")

  const getRarityColor = (rarity: InventoryItem["rarity"]) => {
    switch (rarity) {
      case "common":
        return "bg-gray-500"
      case "rare":
        return "bg-blue-500"
      case "epic":
        return "bg-purple-500"
      case "legendary":
        return "bg-yellow-500"
      default:
        return "bg-gray-500"
    }
  }

  const getRarityLabel = (rarity: InventoryItem["rarity"]) => {
    switch (rarity) {
      case "common":
        return "Comum"
      case "rare":
        return "Raro"
      case "epic":
        return "Épico"
      case "legendary":
        return "Lendário"
      default:
        return "Comum"
    }
  }

  const isEquipped = (itemId: string) => {
    return Object.values(tamagotchi.equippedItems).includes(itemId)
  }

  const handleUseItem = (item: InventoryItem) => {
    if (item.type === "outfit") {
      onEquipItem(item.id, "outfit")
      toast({
        title: "Roupa equipada!",
        description: `${item.name} foi equipada no seu Tamagotchi`,
      })
      return
    }

    if (item.type === "toy" || item.type === "decoration") {
      // These items provide passive effects when owned
      toast({
        title: "Item ativado!",
        description: `${item.name} está proporcionando benefícios passivos`,
      })
      return
    }

    // Consumable items (food)
    if (item.effect) {
      const updates: Partial<TamagotchiState> = {}

      if (item.effect.hunger) {
        updates.hunger = Math.min(100, tamagotchi.hunger + item.effect.hunger)
      }
      if (item.effect.hygiene) {
        updates.hygiene = Math.min(100, tamagotchi.hygiene + item.effect.hygiene)
      }
      if (item.effect.energy) {
        updates.energy = Math.min(100, tamagotchi.energy + item.effect.energy)
      }
      if (item.effect.happiness) {
        updates.happiness = Math.min(100, tamagotchi.happiness + item.effect.happiness)
      }
      if (item.effect.experience) {
        updates.experience = Math.min(100, tamagotchi.experience + item.effect.experience)
      }

      onUpdate(updates)
      onUseItem(item.id, 1)

      toast({
        title: "Item usado!",
        description: `${item.name} foi consumido e aplicou seus efeitos`,
      })
    }
  }

  const filteredItems = tamagotchi.inventory.filter(
    (item) => selectedCategory === "all" || item.type === selectedCategory,
  )

  const categories = [
    { id: "all", label: "Todos", icon: "📦" },
    { id: "outfit", label: "Roupas", icon: "👕" },
    { id: "food", label: "Comidas", icon: "🍽️" },
    { id: "toy", label: "Brinquedos", icon: "🎾" },
    { id: "decoration", label: "Decorações", icon: "🌸" },
  ]

  return (
    <div className="space-y-4">
      {/* Category Filter */}
      <Card className="p-4 bg-card/80 backdrop-blur-sm">
        <h3 className="font-bold text-lg mb-3 text-primary flex items-center gap-2">📦 Inventário</h3>
        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.id as any)}
              className="flex items-center gap-1"
            >
              <span>{category.icon}</span>
              <span>{category.label}</span>
            </Button>
          ))}
        </div>
      </Card>

      {/* Equipped Items */}
      <Card className="p-4 bg-primary/10 border-primary/20">
        <h4 className="font-bold text-primary mb-3">Itens Equipados</h4>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="text-2xl mb-1">👕</div>
            <div className="text-xs text-muted-foreground">Roupa</div>
            <div className="text-sm font-medium">
              {tamagotchi.equippedItems.outfit === "default"
                ? "Padrão"
                : tamagotchi.inventory.find((i) => i.id === tamagotchi.equippedItems.outfit)?.name || "Padrão"}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl mb-1">🎀</div>
            <div className="text-xs text-muted-foreground">Acessório</div>
            <div className="text-sm font-medium">
              {tamagotchi.equippedItems.accessory
                ? tamagotchi.inventory.find((i) => i.id === tamagotchi.equippedItems.accessory)?.name
                : "Nenhum"}
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl mb-1">🎾</div>
            <div className="text-xs text-muted-foreground">Brinquedo</div>
            <div className="text-sm font-medium">
              {tamagotchi.equippedItems.toy
                ? tamagotchi.inventory.find((i) => i.id === tamagotchi.equippedItems.toy)?.name
                : "Nenhum"}
            </div>
          </div>
        </div>
      </Card>

      {/* Inventory Items */}
      {filteredItems.length === 0 ? (
        <Card className="p-8 text-center bg-card/80 backdrop-blur-sm">
          <div className="text-4xl mb-2">📦</div>
          <h4 className="font-medium text-muted-foreground">Inventário vazio</h4>
          <p className="text-sm text-muted-foreground">Visite a loja para comprar itens!</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => (
            <Card key={item.id} className="p-4 bg-card/80 backdrop-blur-sm">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{item.icon}</span>
                  <div>
                    <h4 className="font-medium">{item.name}</h4>
                    <div className="flex items-center gap-2">
                      <Badge className={`${getRarityColor(item.rarity)} text-white text-xs`}>
                        {getRarityLabel(item.rarity)}
                      </Badge>
                      {isEquipped(item.id) && (
                        <Badge variant="secondary" className="text-xs">
                          Equipado
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">x{item.quantity}</div>
                </div>
              </div>

              {/* Item Effects */}
              {item.effect && (
                <div className="grid grid-cols-2 gap-1 text-xs mb-3 p-2 bg-muted/50 rounded">
                  {item.effect.hunger && (
                    <div className="flex items-center gap-1">
                      <span>🍽️</span>
                      <span className="text-green-600">+{item.effect.hunger}%</span>
                    </div>
                  )}
                  {item.effect.hygiene && (
                    <div className="flex items-center gap-1">
                      <span>🛁</span>
                      <span className="text-blue-600">+{item.effect.hygiene}%</span>
                    </div>
                  )}
                  {item.effect.energy && (
                    <div className="flex items-center gap-1">
                      <span>⚡</span>
                      <span className="text-purple-600">+{item.effect.energy}%</span>
                    </div>
                  )}
                  {item.effect.happiness && (
                    <div className="flex items-center gap-1">
                      <span>😊</span>
                      <span className="text-pink-600">+{item.effect.happiness}%</span>
                    </div>
                  )}
                  {item.effect.experience && (
                    <div className="flex items-center gap-1">
                      <span>⭐</span>
                      <span className="text-primary">+{item.effect.experience} XP</span>
                    </div>
                  )}
                </div>
              )}

              <Button
                onClick={() => handleUseItem(item)}
                className="w-full"
                size="sm"
                variant={isEquipped(item.id) ? "secondary" : "default"}
              >
                {item.type === "outfit"
                  ? isEquipped(item.id)
                    ? "Equipado"
                    : "Equipar"
                  : item.type === "food"
                    ? "Usar"
                    : "Ativar"}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
