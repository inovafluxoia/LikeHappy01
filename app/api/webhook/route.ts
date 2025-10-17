import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    console.log("[v0] Webhook recebido:", JSON.stringify(body, null, 2))

    const { id, external_id, status, total_amount, payment_method } = body

    // Aqui você pode processar o webhook conforme necessário
    // Por exemplo, atualizar o status do pagamento no banco de dados
    // ou enviar notificações ao usuário

    if (status === "AUTHORIZED") {
      console.log("[v0] Pagamento autorizado:", { id, external_id, total_amount })
      // Liberar acesso ao usuário
    } else if (status === "FAILED") {
      console.log("[v0] Pagamento falhou:", { id, external_id })
      // Notificar usuário sobre falha
    } else if (status === "CHARGEBACK") {
      console.log("[v0] Chargeback solicitado:", { id, external_id })
      // Bloquear acesso do usuário
    }

    // Sempre retornar 200 para confirmar recebimento do webhook
    return NextResponse.json({ received: true }, { status: 200 })
  } catch (error) {
    console.error("[v0] Erro ao processar webhook:", error)
    // Mesmo com erro, retornar 200 para evitar reenvios desnecessários
    return NextResponse.json({ received: true, error: "Erro ao processar" }, { status: 200 })
  }
}
