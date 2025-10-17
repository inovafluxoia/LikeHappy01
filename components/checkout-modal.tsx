"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { QrCode, Copy, CheckCircle2, Loader2, AlertCircle, X } from "lucide-react"
import { cn } from "@/lib/utils"
import QRCode from "react-qr-code"

interface CheckoutModalProps {
  totalAmount: number
  totalEarned: number
  onClose: () => void
  onSuccess: () => void
}

export function CheckoutModal({ totalAmount, totalEarned, onClose, onSuccess }: CheckoutModalProps) {
  const [step, setStep] = useState<"form" | "pix" | "success">("form")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [pixPayload, setPixPayload] = useState("")
  const [transactionId, setTransactionId] = useState("")
  const [copied, setCopied] = useState(false)

  const [formData, setFormData] = useState({
    name: "Cliente LikeHappy",
    email: "cliente@likehappy.com",
    document: "24125439095",
    phone: "",
  })

  useEffect(() => {
    if (step !== "pix" || !transactionId) return

    let intervalId: NodeJS.Timeout

    const checkPaymentStatus = async () => {
      try {
        console.log("[v0] Verificando status do pagamento automaticamente...")

        const response = await fetch("/api/check-payment", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ transactionId }),
        })

        const data = await response.json()

        if (data.success && data.status === "AUTHORIZED") {
          console.log("[v0] Pagamento aprovado!")
          clearInterval(intervalId)
          setStep("success")
          setTimeout(() => {
            onSuccess()
          }, 3000)
        }
      } catch (err) {
        console.error("[v0] Erro ao verificar pagamento:", err)
      }
    }

    // Start polling every 5 seconds
    intervalId = setInterval(checkPaymentStatus, 5000)

    // Check immediately on mount
    checkPaymentStatus()

    // Cleanup on unmount
    return () => {
      if (intervalId) {
        clearInterval(intervalId)
      }
    }
  }, [step, transactionId, onSuccess])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    setError("")
  }

  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
    }
    return numbers.slice(0, 11).replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
  }

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 11) {
      return numbers.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")
    }
    return numbers.slice(0, 11).replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3")
  }

  const validateForm = () => {
    const phoneNumbers = formData.phone.replace(/\D/g, "")
    if (phoneNumbers.length < 10) {
      setError("Por favor, preencha um telefone válido para receber acesso aos benefícios")
      return false
    }
    return true
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setLoading(true)
    setError("")

    try {
      console.log("[v0] Enviando dados para criar pagamento")

      const response = await fetch("/api/create-payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          customer: {
            name: formData.name,
            email: formData.email,
            document: formData.document,
            phone: formData.phone.replace(/\D/g, ""),
          },
          totalAmount: totalAmount,
        }),
      })

      const data = await response.json()

      console.log("[v0] Resposta do servidor:", data)

      if (!response.ok) {
        throw new Error(data.error || "Erro ao criar pagamento")
      }

      if (data.success && data.transaction.pixPayload) {
        setPixPayload(data.transaction.pixPayload)
        setTransactionId(data.transaction.id)
        setStep("pix")
      } else {
        throw new Error("Payload PIX não recebido")
      }
    } catch (err) {
      console.error("[v0] Erro ao criar pagamento:", err)
      setError(err instanceof Error ? err.message : "Erro ao processar pagamento. Tente novamente.")
    } finally {
      setLoading(false)
    }
  }

  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixPayload)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="absolute inset-0 z-50 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto overscroll-contain">
      <div className="bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 rounded-2xl p-6 max-w-md w-full text-center space-y-4 animate-slide-in shadow-2xl border border-blue-500/30 my-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/60 hover:text-white transition-colors w-10 h-10 flex items-center justify-center touch-manipulation"
          aria-label="Fechar"
        >
          <X className="w-6 h-6" />
        </button>

        {step === "form" && (
          <>
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-cyan-600 to-blue-600 rounded-full shadow-lg shadow-cyan-500/50">
              <QrCode className="w-8 h-8 text-white" />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-white">Pagamento via PIX</h2>
              <p className="text-gray-300 text-sm leading-relaxed">
                Informe seu telefone para receber acesso aos benefícios
              </p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 border border-cyan-500/30">
              <p className="text-xs text-gray-400 mb-1">Valor do Investimento</p>
              <p className="text-3xl font-bold text-cyan-400">R$ {totalAmount.toFixed(2)}</p>
            </div>

            <div className="space-y-3 text-left">
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-white text-sm font-medium">
                  Telefone (WhatsApp)
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  inputMode="tel"
                  placeholder="(00) 00000-0000"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", formatPhone(e.target.value))}
                  maxLength={15}
                  className="bg-slate-800/50 border-slate-700 text-white placeholder:text-gray-500 h-14 text-base touch-manipulation"
                  autoFocus
                />
                <p className="text-xs text-gray-400 leading-relaxed">
                  Você receberá acesso à comunidade exclusiva e benefícios
                </p>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 flex items-start gap-2">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-red-300 text-sm text-left leading-relaxed">{error}</p>
              </div>
            )}

            <Button
              onClick={handleSubmit}
              disabled={loading}
              size="lg"
              className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-base h-14 shadow-lg shadow-cyan-500/50 border border-cyan-400/30 touch-manipulation"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Gerando PIX...
                </>
              ) : (
                "Gerar QR Code PIX"
              )}
            </Button>
          </>
        )}

        {step === "pix" && (
          <>
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-cyan-600 to-blue-600 rounded-full shadow-lg shadow-cyan-500/50">
              <QrCode className="w-8 h-8 text-white" />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-white">Escaneie o QR Code</h2>
              <p className="text-gray-300 text-sm">Use o app do seu banco para pagar</p>
            </div>

            <div className="bg-white rounded-xl p-4">
              <QRCode value={pixPayload} size={Math.min(220, window.innerWidth - 120)} className="mx-auto" />
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-3 border border-cyan-500/30">
              <p className="text-xs text-gray-400 mb-2">Ou copie o código PIX:</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 bg-slate-900/50 text-cyan-400 text-xs p-2.5 rounded overflow-x-auto whitespace-nowrap">
                  {pixPayload.slice(0, 40)}...
                </code>
                <Button
                  onClick={handleCopyPix}
                  size="sm"
                  variant="outline"
                  className={cn(
                    "flex-shrink-0 border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/20 h-10 w-10 p-0 touch-manipulation",
                    copied && "bg-green-500/20 border-green-500/50 text-green-400",
                  )}
                >
                  {copied ? <CheckCircle2 className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>

            <div className="bg-blue-500/20 backdrop-blur-sm rounded-lg p-4 border border-blue-400/30">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Loader2 className="w-4 h-4 text-blue-400 animate-spin" />
                <p className="text-blue-300 text-sm font-semibold">Aguardando pagamento...</p>
              </div>
              <p className="text-blue-200 text-xs">Verificando automaticamente a cada 5 segundos</p>
            </div>
          </>
        )}

        {step === "success" && (
          <>
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-600 rounded-full animate-bounce">
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-white">Pagamento Confirmado!</h2>
              <p className="text-gray-300 text-sm leading-relaxed">
                Olhe o WhatsApp, chegará o acesso e próximos passos por lá
              </p>
            </div>

            <div className="bg-green-500/20 backdrop-blur-sm rounded-xl p-4 border border-green-500/30">
              <p className="text-green-300 text-sm leading-relaxed">
                Você pode sacar seus <span className="font-bold text-xl">R$ {totalEarned.toFixed(2)}</span> agora!
              </p>
            </div>

            <div className="animate-pulse">
              <Loader2 className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
              <p className="text-white text-sm mt-2">Redirecionando...</p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
