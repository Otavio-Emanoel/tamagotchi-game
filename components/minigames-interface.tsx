"use client"

import type { TamagotchiState } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { useToast } from "@/hooks/use-toast"
import { useState, useEffect } from "react"

interface MinigamesInterfaceProps {
  tamagotchi: TamagotchiState
  onUpdate: (updates: Partial<TamagotchiState>) => void
}

interface GameResult {
  coins: number
  experience: number
  message: string
}

export function MinigamesInterface({ tamagotchi, onUpdate }: MinigamesInterfaceProps) {
  const { toast } = useToast()
  const [currentGame, setCurrentGame] = useState<string | null>(null)
  const [gameState, setGameState] = useState<any>({})

  const games = [
    {
      id: "memory-game",
      name: "Jogo da Memória",
      icon: "🧠",
      description: "Encontre os pares de cartas iguais",
      difficulty: "Fácil",
      maxReward: 50,
      energyCost: 10,
    },
    {
      id: "click-game",
      name: "Clique Rápido",
      icon: "🎯",
      description: "Clique nos alvos que aparecem",
      difficulty: "Médio",
      maxReward: 75,
      energyCost: 15,
    },
    {
      id: "number-guess",
      name: "Adivinhe o Número",
      icon: "🔢",
      description: "Adivinhe o número secreto",
      difficulty: "Fácil",
      maxReward: 40,
      energyCost: 8,
    },
    {
      id: "reflex-game",
      name: "Teste de Reflexo",
      icon: "⚡",
      description: "Pressione o botão na hora certa",
      difficulty: "Difícil",
      maxReward: 100,
      energyCost: 20,
    },
    {
      id: "pattern-game",
      name: "Sequência de Cores",
      icon: "🌈",
      description: "Repita a sequência de cores",
      difficulty: "Médio",
      maxReward: 60,
      energyCost: 12,
    },
  ]

  const canPlayGame = (game: any) => {
    return tamagotchi.energy >= game.energyCost && tamagotchi.isAlive
  }

  const startGame = (gameId: string) => {
    const game = games.find((g) => g.id === gameId)
    if (!game || !canPlayGame(game)) return

    setCurrentGame(gameId)
    initializeGame(gameId)
  }

  const initializeGame = (gameId: string) => {
    switch (gameId) {
      case "memory-game":
        initMemoryGame()
        break
      case "click-game":
        initClickGame()
        break
      case "number-guess":
        initNumberGuess()
        break
      case "reflex-game":
        initReflexGame()
        break
      case "pattern-game":
        initPatternGame()
        break
    }
  }

  const endGame = (result: GameResult) => {
    const game = games.find((g) => g.id === currentGame)
    if (!game) return

    onUpdate({
      coins: tamagotchi.coins + result.coins,
      experience: Math.min(100, tamagotchi.experience + result.experience),
      energy: Math.max(0, tamagotchi.energy - game.energyCost),
    })

    toast({
      title: "Jogo finalizado!",
      description: `${result.message} (+${result.coins} moedas, +${result.experience} XP)`,
    })

    setCurrentGame(null)
    setGameState({})
  }

  // Memory Game
  const initMemoryGame = () => {
    const cards = ["🐱", "🐶", "🐰", "🐸", "🦊", "🐼", "🐨", "🐯"]
    const gameCards = [...cards, ...cards].sort(() => Math.random() - 0.5)
    setGameState({
      cards: gameCards,
      flipped: [],
      matched: [],
      moves: 0,
      timeLeft: 60,
    })
  }

  const MemoryGame = () => {
    const [timeLeft, setTimeLeft] = useState(gameState.timeLeft || 60)

    useEffect(() => {
      if (timeLeft > 0) {
        const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
        return () => clearTimeout(timer)
      } else {
        // Time's up
        const score = Math.max(0, 30 - gameState.moves)
        endGame({
          coins: score,
          experience: Math.floor(score / 2),
          message: `Tempo esgotado! ${gameState.matched.length / 2} pares encontrados`,
        })
      }
    }, [timeLeft])

    const flipCard = (index: number) => {
      if (gameState.flipped.length >= 2 || gameState.flipped.includes(index) || gameState.matched.includes(index))
        return

      const newFlipped = [...gameState.flipped, index]
      setGameState({ ...gameState, flipped: newFlipped })

      if (newFlipped.length === 2) {
        const [first, second] = newFlipped
        if (gameState.cards[first] === gameState.cards[second]) {
          // Match found
          setTimeout(() => {
            const newMatched = [...gameState.matched, first, second]
            const newMoves = gameState.moves + 1
            setGameState({
              ...gameState,
              matched: newMatched,
              flipped: [],
              moves: newMoves,
            })

            // Check if game is complete
            if (newMatched.length === gameState.cards.length) {
              const score = Math.max(10, 50 - newMoves)
              endGame({
                coins: score,
                experience: Math.floor(score / 2),
                message: `Parabéns! Completado em ${newMoves} movimentos`,
              })
            }
          }, 1000)
        } else {
          // No match
          setTimeout(() => {
            setGameState({
              ...gameState,
              flipped: [],
              moves: gameState.moves + 1,
            })
          }, 1000)
        }
      }
    }

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>Movimentos: {gameState.moves}</div>
          <div>Tempo: {timeLeft}s</div>
        </div>
        <Progress value={(timeLeft / 60) * 100} className="h-2" />
        <div className="grid grid-cols-4 gap-2">
          {gameState.cards.map((card: string, index: number) => (
            <Button
              key={index}
              variant="outline"
              className="aspect-square text-2xl p-0 bg-transparent"
              onClick={() => flipCard(index)}
              disabled={gameState.matched.includes(index)}
            >
              {gameState.flipped.includes(index) || gameState.matched.includes(index) ? card : "❓"}
            </Button>
          ))}
        </div>
        <Button variant="destructive" onClick={() => setCurrentGame(null)} className="w-full">
          Desistir
        </Button>
      </div>
    )
  }

  // Click Game
  const initClickGame = () => {
    setGameState({
      targets: [],
      score: 0,
      timeLeft: 30,
      gameActive: true,
    })
  }

  const ClickGame = () => {
    const [timeLeft, setTimeLeft] = useState(30)
    const [targets, setTargets] = useState<Array<{ id: number; x: number; y: number }>>([])
    const [score, setScore] = useState(0)

    useEffect(() => {
      if (timeLeft > 0) {
        const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
        return () => clearTimeout(timer)
      } else {
        endGame({
          coins: score * 2,
          experience: Math.floor(score / 2),
          message: `${score} alvos atingidos!`,
        })
      }
    }, [timeLeft])

    useEffect(() => {
      const spawnTarget = () => {
        if (timeLeft <= 0) return
        const newTarget = {
          id: Date.now(),
          x: Math.random() * 80,
          y: Math.random() * 60,
        }
        setTargets((prev) => [...prev, newTarget])

        setTimeout(() => {
          setTargets((prev) => prev.filter((t) => t.id !== newTarget.id))
        }, 2000)
      }

      const interval = setInterval(spawnTarget, 1000)
      return () => clearInterval(interval)
    }, [timeLeft])

    const hitTarget = (targetId: number) => {
      setTargets((prev) => prev.filter((t) => t.id !== targetId))
      setScore((prev) => prev + 1)
    }

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <div>Pontuação: {score}</div>
          <div>Tempo: {timeLeft}s</div>
        </div>
        <Progress value={(timeLeft / 30) * 100} className="h-2" />
        <div className="relative bg-muted/20 rounded-lg h-64 overflow-hidden">
          {targets.map((target) => (
            <Button
              key={target.id}
              className="absolute w-12 h-12 rounded-full p-0 text-2xl animate-pulse"
              style={{ left: `${target.x}%`, top: `${target.y}%` }}
              onClick={() => hitTarget(target.id)}
            >
              🎯
            </Button>
          ))}
        </div>
        <Button variant="destructive" onClick={() => setCurrentGame(null)} className="w-full">
          Desistir
        </Button>
      </div>
    )
  }

  // Number Guess Game
  const initNumberGuess = () => {
    setGameState({
      targetNumber: Math.floor(Math.random() * 100) + 1,
      guesses: [],
      attemptsLeft: 7,
      currentGuess: "",
    })
  }

  const NumberGuessGame = () => {
    const [currentGuess, setCurrentGuess] = useState("")

    const makeGuess = () => {
      const guess = Number.parseInt(currentGuess)
      if (isNaN(guess) || guess < 1 || guess > 100) return

      const newGuesses = [...gameState.guesses, guess]
      const attemptsLeft = gameState.attemptsLeft - 1

      if (guess === gameState.targetNumber) {
        const score = Math.max(10, 40 - (newGuesses.length - 1) * 5)
        endGame({
          coins: score,
          experience: Math.floor(score / 2),
          message: `Acertou em ${newGuesses.length} tentativas!`,
        })
        return
      }

      if (attemptsLeft === 0) {
        endGame({
          coins: 5,
          experience: 2,
          message: `Não conseguiu! O número era ${gameState.targetNumber}`,
        })
        return
      }

      setGameState({
        ...gameState,
        guesses: newGuesses,
        attemptsLeft,
      })
      setCurrentGuess("")
    }

    const getHint = (guess: number) => {
      if (guess === gameState.targetNumber) return "🎉 Correto!"
      if (guess < gameState.targetNumber) return "📈 Muito baixo"
      return "📉 Muito alto"
    }

    return (
      <div className="space-y-4">
        <div className="text-center">
          <h4 className="font-bold">Adivinhe o número entre 1 e 100</h4>
          <p className="text-sm text-muted-foreground">Tentativas restantes: {gameState.attemptsLeft}</p>
        </div>

        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            max="100"
            value={currentGuess}
            onChange={(e) => setCurrentGuess(e.target.value)}
            className="flex-1 px-3 py-2 border rounded-md"
            placeholder="Digite um número..."
          />
          <Button onClick={makeGuess} disabled={!currentGuess}>
            Tentar
          </Button>
        </div>

        <div className="space-y-2 max-h-32 overflow-y-auto">
          {gameState.guesses.map((guess: number, index: number) => (
            <div key={index} className="flex justify-between items-center p-2 bg-muted/20 rounded">
              <span>{guess}</span>
              <span className="text-sm">{getHint(guess)}</span>
            </div>
          ))}
        </div>

        <Button variant="destructive" onClick={() => setCurrentGame(null)} className="w-full">
          Desistir
        </Button>
      </div>
    )
  }

  // Reflex Game
  const initReflexGame = () => {
    setGameState({
      phase: "waiting", // waiting, ready, go, finished
      startTime: null,
      reactionTime: null,
      round: 1,
      totalRounds: 5,
      scores: [],
    })
  }

  const ReflexGame = () => {
    const [phase, setPhase] = useState("waiting")
    const [startTime, setStartTime] = useState<number | null>(null)
    const [scores, setScores] = useState<number[]>([])
    const [round, setRound] = useState(1)

    const startRound = () => {
      setPhase("ready")
      const delay = Math.random() * 3000 + 1000 // 1-4 seconds
      setTimeout(() => {
        setPhase("go")
        setStartTime(Date.now())
      }, delay)
    }

    const handleClick = () => {
      if (phase === "go" && startTime) {
        const reactionTime = Date.now() - startTime
        const newScores = [...scores, reactionTime]
        setScores(newScores)

        if (round >= 5) {
          // Game finished
          const avgTime = newScores.reduce((a, b) => a + b, 0) / newScores.length
          const score = Math.max(10, Math.floor(100 - avgTime / 10))
          endGame({
            coins: score,
            experience: Math.floor(score / 3),
            message: `Tempo médio: ${avgTime.toFixed(0)}ms`,
          })
        } else {
          setRound(round + 1)
          setPhase("waiting")
        }
      } else if (phase === "ready") {
        // Clicked too early
        endGame({
          coins: 5,
          experience: 1,
          message: "Muito cedo! Espere o sinal verde.",
        })
      }
    }

    return (
      <div className="space-y-4">
        <div className="text-center">
          <h4 className="font-bold">Teste de Reflexo</h4>
          <p className="text-sm text-muted-foreground">Rodada {round}/5 - Clique quando ficar verde!</p>
        </div>

        <div
          className={`
            h-32 rounded-lg flex items-center justify-center cursor-pointer text-white font-bold text-xl
            ${phase === "waiting" ? "bg-gray-500" : ""}
            ${phase === "ready" ? "bg-red-500" : ""}
            ${phase === "go" ? "bg-green-500" : ""}
          `}
          onClick={handleClick}
        >
          {phase === "waiting" && <span>Clique para começar</span>}
          {phase === "ready" && <span>Aguarde...</span>}
          {phase === "go" && <span>CLIQUE AGORA!</span>}
        </div>

        {phase === "waiting" && round === 1 && (
          <Button onClick={startRound} className="w-full">
            Começar Rodada
          </Button>
        )}

        {phase === "waiting" && round > 1 && (
          <Button onClick={startRound} className="w-full">
            Próxima Rodada
          </Button>
        )}

        {scores.length > 0 && (
          <div className="space-y-1">
            <h5 className="font-medium">Tempos de Reação:</h5>
            {scores.map((time, index) => (
              <div key={index} className="text-sm">
                Rodada {index + 1}: {time}ms
              </div>
            ))}
          </div>
        )}

        <Button variant="destructive" onClick={() => setCurrentGame(null)} className="w-full">
          Desistir
        </Button>
      </div>
    )
  }

  // Pattern Game
  const initPatternGame = () => {
    setGameState({
      sequence: [],
      playerSequence: [],
      showingSequence: false,
      level: 1,
      gameActive: true,
    })
  }

  const PatternGame = () => {
    const [sequence, setSequence] = useState<number[]>([])
    const [playerSequence, setPlayerSequence] = useState<number[]>([])
    const [showingSequence, setShowingSequence] = useState(false)
    const [level, setLevel] = useState(1)
    const [activeButton, setActiveButton] = useState<number | null>(null)

    const colors = ["bg-red-500", "bg-blue-500", "bg-green-500", "bg-yellow-500"]

    useEffect(() => {
      startNewLevel()
    }, [])

    const startNewLevel = () => {
      const newSequence = [...sequence, Math.floor(Math.random() * 4)]
      setSequence(newSequence)
      setPlayerSequence([])
      showSequence(newSequence)
    }

    const showSequence = (seq: number[]) => {
      setShowingSequence(true)
      seq.forEach((color, index) => {
        setTimeout(
          () => {
            setActiveButton(color)
            setTimeout(() => setActiveButton(null), 400)
          },
          (index + 1) * 600,
        )
      })
      setTimeout(() => setShowingSequence(false), seq.length * 600 + 500)
    }

    const handleColorClick = (colorIndex: number) => {
      if (showingSequence) return

      const newPlayerSequence = [...playerSequence, colorIndex]
      setPlayerSequence(newPlayerSequence)

      if (newPlayerSequence[newPlayerSequence.length - 1] !== sequence[newPlayerSequence.length - 1]) {
        // Wrong color
        const score = Math.max(5, (level - 1) * 10)
        endGame({
          coins: score,
          experience: Math.floor(score / 2),
          message: `Chegou ao nível ${level}!`,
        })
        return
      }

      if (newPlayerSequence.length === sequence.length) {
        // Level complete
        if (level >= 10) {
          // Game won
          endGame({
            coins: 100,
            experience: 30,
            message: "Parabéns! Completou todos os níveis!",
          })
        } else {
          setLevel(level + 1)
          setTimeout(startNewLevel, 1000)
        }
      }
    }

    return (
      <div className="space-y-4">
        <div className="text-center">
          <h4 className="font-bold">Sequência de Cores</h4>
          <p className="text-sm text-muted-foreground">Nível {level} - Repita a sequência</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {colors.map((color, index) => (
            <Button
              key={index}
              className={`
                aspect-square text-4xl p-0 ${color}
                ${activeButton === index ? "ring-4 ring-white" : ""}
                ${showingSequence ? "cursor-not-allowed" : ""}
              `}
              onClick={() => handleColorClick(index)}
              disabled={showingSequence}
            >
              {index === 0 && "🔴"}
              {index === 1 && "🔵"}
              {index === 2 && "🟢"}
              {index === 3 && "🟡"}
            </Button>
          ))}
        </div>

        {showingSequence && <div className="text-center text-sm text-muted-foreground">Observe a sequência...</div>}

        <Button variant="destructive" onClick={() => setCurrentGame(null)} className="w-full">
          Desistir
        </Button>
      </div>
    )
  }

  if (currentGame) {
    return (
      <Card className="p-6 bg-card/80 backdrop-blur-sm">
        {currentGame === "memory-game" && <MemoryGame />}
        {currentGame === "click-game" && <ClickGame />}
        {currentGame === "number-guess" && <NumberGuessGame />}
        {currentGame === "reflex-game" && <ReflexGame />}
        {currentGame === "pattern-game" && <PatternGame />}
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 bg-card/80 backdrop-blur-sm">
        <h3 className="font-bold text-lg mb-3 text-primary flex items-center gap-2">🎮 Mini-jogos</h3>
        <p className="text-sm text-muted-foreground mb-4">Jogue para ganhar moedas e experiência!</p>

        <div className="flex items-center gap-2 text-sm">
          <span>⚡ Energia:</span>
          <Progress value={tamagotchi.energy} className="flex-1 h-2" />
          <span>{tamagotchi.energy}%</span>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {games.map((game) => {
          const canPlay = canPlayGame(game)
          return (
            <Card key={game.id} className={`p-4 bg-card/80 backdrop-blur-sm ${!canPlay ? "opacity-60" : ""}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{game.icon}</span>
                  <div>
                    <h4 className="font-medium">{game.name}</h4>
                    <Badge variant="outline" className="text-xs">
                      {game.difficulty}
                    </Badge>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-primary">Até {game.maxReward} 🪙</div>
                  <div className="text-xs text-muted-foreground">-{game.energyCost} energia</div>
                </div>
              </div>

              <p className="text-sm text-muted-foreground mb-4">{game.description}</p>

              <Button onClick={() => startGame(game.id)} disabled={!canPlay} className="w-full" size="sm">
                {!canPlay ? "Sem energia" : "Jogar"}
              </Button>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
