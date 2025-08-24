"use client"

import type { TamagotchiState, InventoryItem } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { useState } from "react"

interface ShopInterfaceProps {
  tamagotchi: TamagotchiState
  onUpdate: (updates: Partial<TamagotchiState>) => void
  onPurchase: (item: Omit<InventoryItem, "quantity">, quantity?: number) => void
}

interface ShopItem extends Omit<InventoryItem, "quantity"> {
  price: number
  description: string
  levelRequired: number
}

export function ShopInterface({ tamagotchi, onUpdate, onPurchase }: ShopInterfaceProps) {
  const { toast } = useToast()
  const [selectedCategory, setSelectedCategory] = useState<"all" | "outfit" | "food" | "toy" | "decoration">("all")

  const shopItems: ShopItem[] = [
    // Outfits
    {
      id: "casual-outfit",
      name: "Roupa Casual",
      icon: "👕",
      type: "outfit",
      rarity: "common",
      price: 50,
      description: "Uma roupa confortável para o dia a dia",
      levelRequired: 1,
    },
    {
      id: "formal-outfit",
      name: "Roupa Formal",
      icon: "🤵",
      type: "outfit",
      rarity: "rare",
      price: 150,
      description: "Elegante traje para ocasiões especiais",
      levelRequired: 3,
    },
    {
      id: "superhero-outfit",
      name: "Fantasia de Super-herói",
      icon: "🦸",
      type: "outfit",
      rarity: "epic",
      price: 300,
      description: "Vista-se como um verdadeiro herói!",
      levelRequired: 5,
      effect: { happiness: 10, experience: 5 },
    },
    {
      id: "rainbow-outfit",
      name: "Roupa Arco-íris",
      icon: "🌈",
      type: "outfit",
      rarity: "legendary",
      price: 500,
      description: "Roupa mágica que brilha com todas as cores",
      levelRequired: 8,
      effect: { happiness: 20, energy: 10, experience: 10 },
    },

    // Foods
    {
      id: "gourmet-meal",
      name: "Refeição Gourmet",
      icon: "🍽️",
      type: "food",
      rarity: "rare",
      price: 75,
      description: "Uma deliciosa refeição preparada por chefs",
      levelRequired: 2,
      effect: { hunger: 40, happiness: 15, experience: 8 },
    },
    {
      id: "birthday-cake",
      name: "Bolo de Aniversário",
      icon: "🎂",
      type: "food",
      rarity: "epic",
      price: 120,
      description: "Bolo especial que traz muita alegria",
      levelRequired: 4,
      effect: { hunger: 30, happiness: 30, experience: 15 },
    },
    {
      id: "magic-potion",
      name: "Poção Mágica",
      icon: "🧪",
      type: "food",
      rarity: "legendary",
      price: 200,
      description: "Poção que restaura completamente todos os status",
      levelRequired: 6,
      effect: { hunger: 50, hygiene: 30, energy: 40, happiness: 25, experience: 20 },
    },

    // Toys
    {
      id: "rubber-ball",
      name: "Bola de Borracha",
      icon: "⚽",
      type: "toy",
      rarity: "common",
      price: 30,
      description: "Bola divertida para brincar",
      levelRequired: 1,
      effect: { happiness: 15, experience: 5 },
    },
    {
      id: "puzzle-game",
      name: "Quebra-cabeça",
      icon: "🧩",
      type: "toy",
      rarity: "rare",
      price: 80,
      description: "Jogo que desenvolve a inteligência",
      levelRequired: 3,
      effect: { happiness: 20, experience: 12 },
    },
    {
      id: "robot-companion",
      name: "Robô Companheiro",
      icon: "🤖",
      type: "toy",
      rarity: "epic",
      price: 250,
      description: "Um amigo robótico para brincar",
      levelRequired: 5,
      effect: { happiness: 35, energy: 15, experience: 18 },
    },

    // Decorations
    {
      id: "flower-pot",
      name: "Vaso de Flores",
      icon: "🌸",
      type: "decoration",
      rarity: "common",
      price: 40,
      description: "Belas flores para decorar o ambiente",
      levelRequired: 1,
      effect: { happiness: 5, hygiene: 5 },
    },
    {
      id: "rainbow-lamp",
      name: "Lâmpada Arco-íris",
      icon: "💡",
      type: "decoration",
      rarity: "rare",
      price: 100,
      description: "Iluminação colorida e alegre",
      levelRequired: 3,
      effect: { happiness: 10, energy: 8 },
    },
    {
      id: "crystal-fountain",
      name: "Fonte de Cristal",
      icon: "⛲",
      type: "decoration",
      rarity: "legendary",
      price: 400,
      description: "Fonte mágica que purifica o ambiente",
      levelRequired: 7,
      effect: { hygiene: 20, happiness: 15, energy: 10 },
    },
  ]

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

  const canPurchase = (item: ShopItem) => {
    return tamagotchi.coins >= item.price && tamagotchi.level >= item.levelRequired
  }

  const purchaseItem = (item: ShopItem) => {
    if (!canPurchase(item)) {
      toast({
        title: "Não é possível comprar",
        description: tamagotchi.coins < item.price ? "Moedas insuficientes" : `Nível ${item.levelRequired} necessário`,
        variant: "destructive",
      })
      return
    }

    onUpdate({ coins: tamagotchi.coins - item.price })
    onPurchase(item)

    toast({
      title: "Item comprado!",
      description: `${item.name} foi adicionado ao seu inventário`,
    })
  }

  const filteredItems = shopItems.filter((item) => selectedCategory === "all" || item.type === selectedCategory)

  const categories = [
    { id: "all", label: "Todos", icon: "🛍️" },
    { id: "outfit", label: "Roupas", icon: "👕" },
    { id: "food", label: "Comidas", icon: "🍽️" },
    { id: "toy", label: "Brinquedos", icon: "🎾" },
    { id: "decoration", label: "Decorações", icon: "🌸" },
  ]

  return (
    <div className="space-y-4">
      {/* Category Filter */}
      <Card className="p-4 bg-card/80 backdrop-blur-sm">
        <h3 className="font-bold text-lg mb-3 text-primary flex items-center gap-2">🛍️ Loja do Tamagotchi</h3>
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

      {/* Shop Items */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredItems.map((item) => {
          const canBuy = canPurchase(item)
          return (
            <Card key={item.id} className={`p-4 bg-card/80 backdrop-blur-sm ${!canBuy ? "opacity-60" : ""}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{item.icon}</span>
                  <div>
                    <h4 className="font-medium">{item.name}</h4>
                    <Badge className={`${getRarityColor(item.rarity)} text-white text-xs`}>
                      {getRarityLabel(item.rarity)}
                    </Badge>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-lg font-bold">
                    <span>🪙</span>
                    <span className={tamagotchi.coins < item.price ? "text-red-500" : "text-primary"}>
                      {item.price}
                    </span>
                  </div>
                  {item.levelRequired > 1 && (
                    <div className="text-xs text-muted-foreground">Nv.{item.levelRequired}+</div>
                  )}
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-3">{item.description}</p>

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

              <Button onClick={() => purchaseItem(item)} disabled={!canBuy} className="w-full" size="sm">
                {!canBuy ? (tamagotchi.coins < item.price ? "Sem moedas" : "Nível baixo") : "Comprar"}
              </Button>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
