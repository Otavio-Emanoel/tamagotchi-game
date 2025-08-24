"use client"

import type { TamagotchiState } from "@/app/page"
import { useEffect, useState } from "react"

interface TamagotchiCharacterProps {
  tamagotchi: TamagotchiState
}

export function TamagotchiCharacter({ tamagotchi }: TamagotchiCharacterProps) {
  const [isAnimating, setIsAnimating] = useState(false)

  // Trigger animation based on mood changes
  useEffect(() => {
    setIsAnimating(true)
    const timer = setTimeout(() => setIsAnimating(false), 500)
    return () => clearTimeout(timer)
  }, [tamagotchi.mood, tamagotchi.happiness])

  const getCharacterSVG = () => {
    const bodyColor = tamagotchi.isAlive ? "#FFB6C1" : "#A0A0A0"
    const eyeState = tamagotchi.mood === "tired" ? "closed" : "open"
    const mouthState =
      tamagotchi.mood === "happy" || tamagotchi.mood === "excited"
        ? "happy"
        : tamagotchi.mood === "sad"
          ? "sad"
          : "neutral"

    // Outfit colors and accessories
    const outfitStyles = {
      "casual-outfit": { color: "#4A90E2", accessory: "cap" },
      "formal-outfit": { color: "#2C3E50", accessory: "tie" },
      "superhero-outfit": { color: "#E74C3C", accessory: "cape" },
      "rainbow-outfit": { color: "url(#rainbow)", accessory: "sparkles" },
      default: { color: "none", accessory: "none" },
    }

    const currentOutfit = outfitStyles[tamagotchi.outfit as keyof typeof outfitStyles] || outfitStyles.default

    return (
      <svg width="120" height="140" viewBox="0 0 120 140" className="drop-shadow-lg">
        <defs>
          <linearGradient id="rainbow" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FF6B6B" />
            <stop offset="16.66%" stopColor="#FFE66D" />
            <stop offset="33.33%" stopColor="#4ECDC4" />
            <stop offset="50%" stopColor="#45B7D1" />
            <stop offset="66.66%" stopColor="#96CEB4" />
            <stop offset="83.33%" stopColor="#FFEAA7" />
            <stop offset="100%" stopColor="#DDA0DD" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Cape for superhero outfit */}
        {currentOutfit.accessory === "cape" && (
          <path d="M30 45 Q20 50 25 80 Q30 90 35 85 L35 50 Z" fill="#8B0000" opacity="0.8" />
        )}

        {/* Body */}
        <ellipse cx="60" cy="80" rx="35" ry="45" fill={bodyColor} stroke="#000" strokeWidth="2" />

        {/* Outfit/Shirt */}
        {currentOutfit.color !== "none" && (
          <ellipse cx="60" cy="90" rx="30" ry="35" fill={currentOutfit.color} stroke="#000" strokeWidth="1.5" />
        )}

        {/* Head */}
        <circle cx="60" cy="40" r="25" fill={bodyColor} stroke="#000" strokeWidth="2" />

        {/* Eyes */}
        {eyeState === "open" ? (
          <>
            <circle cx="52" cy="35" r="4" fill="#000" />
            <circle cx="68" cy="35" r="4" fill="#000" />
            <circle cx="53" cy="34" r="1.5" fill="#FFF" />
            <circle cx="69" cy="34" r="1.5" fill="#FFF" />
          </>
        ) : (
          <>
            <path d="M48 35 Q52 32 56 35" stroke="#000" strokeWidth="2" fill="none" />
            <path d="M64 35 Q68 32 72 35" stroke="#000" strokeWidth="2" fill="none" />
          </>
        )}

        {/* Mouth */}
        {mouthState === "happy" && <path d="M52 48 Q60 55 68 48" stroke="#000" strokeWidth="2" fill="none" />}
        {mouthState === "sad" && <path d="M52 52 Q60 45 68 52" stroke="#000" strokeWidth="2" fill="none" />}
        {mouthState === "neutral" && <line x1="55" y1="50" x2="65" y2="50" stroke="#000" strokeWidth="2" />}

        {/* Accessories */}
        {currentOutfit.accessory === "cap" && (
          <>
            <ellipse cx="60" cy="20" rx="28" ry="8" fill={currentOutfit.color} stroke="#000" strokeWidth="1.5" />
            <ellipse cx="60" cy="18" rx="20" ry="12" fill={currentOutfit.color} stroke="#000" strokeWidth="1.5" />
          </>
        )}

        {currentOutfit.accessory === "tie" && (
          <path d="M60 65 L58 75 Q60 85 62 75 Z" fill="#8B0000" stroke="#000" strokeWidth="1" />
        )}

        {currentOutfit.accessory === "sparkles" && (
          <>
            <text x="25" y="25" fontSize="12" fill="#FFD700">
              ✨
            </text>
            <text x="85" y="35" fontSize="10" fill="#FFD700">
              ✨
            </text>
            <text x="35" y="110" fontSize="8" fill="#FFD700">
              ✨
            </text>
            <text x="90" y="100" fontSize="10" fill="#FFD700">
              ✨
            </text>
          </>
        )}

        {/* Glow effect when very happy */}
        {tamagotchi.happiness > 80 && (
          <circle
            cx="60"
            cy="70"
            r="50"
            fill="none"
            stroke="#FFD700"
            strokeWidth="2"
            opacity="0.3"
            filter="url(#glow)"
          />
        )}

        {/* Arms */}
        <ellipse cx="25" cy="70" rx="8" ry="20" fill={bodyColor} stroke="#000" strokeWidth="2" />
        <ellipse cx="95" cy="70" rx="8" ry="20" fill={bodyColor} stroke="#000" strokeWidth="2" />

        {/* Legs */}
        <ellipse cx="45" cy="125" rx="8" ry="15" fill={bodyColor} stroke="#000" strokeWidth="2" />
        <ellipse cx="75" cy="125" rx="8" ry="15" fill={bodyColor} stroke="#000" strokeWidth="2" />
      </svg>
    )
  }

  const getCharacterSize = () => {
    if (tamagotchi.level >= 10) return "scale-150"
    if (tamagotchi.level >= 5) return "scale-125"
    return "scale-100"
  }

  const getMoodMessage = () => {
    if (!tamagotchi.isAlive) return "Seu Tamagotchi precisa de cuidados urgentes!"

    if (tamagotchi.outfit !== "default") {
      const outfitMessages: Record<string, string> = {
        "casual-outfit": "Estou confortável com essa roupa!",
        "formal-outfit": "Me sinto muito elegante!",
        "superhero-outfit": "Sou um super-herói!",
        "rainbow-outfit": "Brilho com todas as cores!",
      }

      if (outfitMessages[tamagotchi.outfit]) {
        return outfitMessages[tamagotchi.outfit]
      }
    }

    switch (tamagotchi.mood) {
      case "happy":
        return "Estou muito feliz!"
      case "excited":
        return "Que incrível! Estou radiante!"
      case "sad":
        return "Preciso de mais atenção..."
      case "tired":
        return "Estou com muito sono..."
      case "hungry":
        return "Estou com fome!"
      case "dirty":
        return "Preciso de um banho!"
      default:
        return "Como você está?"
    }
  }

  return (
    <div className="text-center space-y-4">
      <div className="relative">
        <div
          className={`
            ${getCharacterSize()} 
            ${isAnimating ? "animate-wiggle" : "animate-bounce-gentle"}
            ${tamagotchi.happiness > 70 ? "animate-pulse-glow" : ""}
            transition-all duration-300 cursor-pointer hover:scale-110
          `}
          onClick={() => setIsAnimating(true)}
        >
          {getCharacterSVG()}
        </div>

        {/* Level indicator */}
        <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs font-bold px-2 py-1 rounded-full">
          Nv.{tamagotchi.level}
        </div>
      </div>

      <div className="bg-muted/50 rounded-lg p-3">
        <p className="text-sm font-medium text-muted-foreground">{getMoodMessage()}</p>
      </div>

      {/* Status indicators */}
      <div className="flex justify-center space-x-2">
        {tamagotchi.hunger < 30 && <span className="text-red-500 animate-pulse">🍽️</span>}
        {tamagotchi.hygiene < 30 && <span className="text-blue-500 animate-pulse">🛁</span>}
        {tamagotchi.energy < 30 && <span className="text-purple-500 animate-pulse">💤</span>}
        {tamagotchi.happiness < 30 && <span className="text-pink-500 animate-pulse">🎾</span>}
      </div>
    </div>
  )
}
