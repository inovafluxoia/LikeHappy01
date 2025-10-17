"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Mountain, Globe, ChevronRight, Zap, Sparkles } from "lucide-react"
import { cn } from "@/lib/utils"

interface OnboardingProps {
  onComplete: () => void
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [isSliding, setIsSliding] = useState(false)

  const steps = [
    {
      icon: Sparkles,
      title: "LikeHappy",
      subtitle: "Beleza que Paga em Dinheiro Real",
      description: "Curta as vistas mais deslumbrantes do planeta e ganhe R$ 5,00 por cada curtida. Sim, é real.",
      gradient: "from-sky-900 via-blue-900 to-indigo-900",
      iconColor: "text-cyan-400",
    },
    {
      icon: Mountain,
      title: "Maravilhas do Mundo",
      subtitle: "Criadas pela Natureza",
      description:
        "Paisagens épicas esculpidas por milhões de anos. Cada imagem é uma obra-prima divina que você vai curtir e LUCRAR.",
      gradient: "from-emerald-900 via-teal-900 to-cyan-900",
      iconColor: "text-emerald-400",
    },
    {
      icon: Globe,
      title: "R$ 5,00 por Curtida",
      subtitle: "Dinheiro Real, Sem Enrolação",
      description:
        "Cada curtida deposita R$ 5,00 direto na sua conta. Quanto mais você aprecia a beleza do mundo, mais você GANHA.",
      gradient: "from-violet-900 via-purple-900 to-fuchsia-900",
      iconColor: "text-violet-400",
    },
    {
      icon: Zap,
      title: "Ganhe até R$ 50,00",
      subtitle: "Nesta Demonstração",
      description:
        "10 paisagens de tirar o fôlego esperando por você. Curta todas agora e embolse R$ 50,00 em minutos.",
      gradient: "from-orange-900 via-amber-900 to-yellow-900",
      iconColor: "text-amber-400",
    },
  ]

  const currentStepData = steps[currentStep]
  const isLastStep = currentStep === steps.length - 1

  const handleNext = () => {
    if (isLastStep) {
      onComplete()
    } else {
      setIsSliding(true)
      setTimeout(() => {
        setCurrentStep((prev) => prev + 1)
        setIsSliding(false)
      }, 300)
    }
  }

  if (!currentStepData) {
    return null
  }

  return (
    <div
      className={cn(
        "min-h-screen h-full bg-gradient-to-br transition-all duration-700 overflow-hidden",
        currentStepData.gradient,
      )}
    >
      <div className="absolute top-4 left-4 right-4 flex gap-2 z-10 pt-safe">
        {steps.map((_, index) => (
          <div
            key={index}
            className={cn(
              "h-1 flex-1 rounded-full transition-all duration-300",
              index <= currentStep ? "bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]" : "bg-white/20",
            )}
          />
        ))}
      </div>

      <div className="min-h-screen h-full flex items-center justify-center px-6 py-20 pt-safe pb-safe">
        <div
          className={cn(
            "w-full space-y-8 text-center transition-all duration-300",
            isSliding ? "opacity-0 -translate-x-full" : "opacity-100 translate-x-0",
          )}
        >
          <div className="flex justify-center animate-in fade-in zoom-in duration-500">
            <div className="relative">
              <div className="absolute inset-0 bg-cyan-500/30 rounded-full blur-2xl animate-pulse" />
              <div className="relative w-28 h-28 bg-gradient-to-br from-slate-800 to-slate-900 rounded-full shadow-2xl flex items-center justify-center border-2 border-cyan-400/50 animate-bounce-slow">
                <currentStepData.icon className={cn("w-14 h-14", currentStepData.iconColor)} />
              </div>
            </div>
          </div>

          <div className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
            <div className="space-y-2">
              <h1 className="text-4xl md:text-5xl font-bold text-white text-balance leading-tight tracking-tight px-4">
                {currentStepData.title}
              </h1>
              <p className="text-xl md:text-2xl font-semibold text-cyan-300 text-balance px-4">
                {currentStepData.subtitle}
              </p>
            </div>
            <p className="text-base md:text-lg text-gray-300 text-pretty max-w-md mx-auto leading-relaxed px-6">
              {currentStepData.description}
            </p>
          </div>

          <div className="space-y-4 pt-4 animate-in fade-in slide-in-from-bottom-4 duration-500 delay-300 px-6">
            <Button
              onClick={handleNext}
              size="lg"
              className="w-full max-w-sm mx-auto bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-lg h-16 shadow-2xl shadow-cyan-500/50 group hover:scale-105 transition-transform active:scale-95 border border-cyan-400/30 touch-manipulation"
            >
              {isLastStep ? (
                <>
                  Começar Agora
                  <Zap className="w-5 h-5 ml-2 group-hover:rotate-12 transition-transform" />
                </>
              ) : (
                <>
                  Continuar
                  <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </Button>

            <p className="text-sm text-gray-400 font-medium">
              {currentStep + 1} de {steps.length}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
