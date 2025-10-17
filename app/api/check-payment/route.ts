import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { transactionId } = await request.json()

    if (!transactionId) {
      return NextResponse.json({ error: "Transaction ID é obrigatório" }, { status: 400 })
    }

    const apiSecret = process.env.LIRAPAY_API_SECRET

    if (!apiSecret) {
      console.error("[v0] LIRAPAY_API_SECRET não configurado")
      return NextResponse.json({ error: "Configuração de API inválida" }, { status: 500 })
    }

    // Consultar status da transação na API LiraPay
    const response = await fetch(`https://api.lirapaybr.com/v1/transactions/${transactionId}`, {
      method: "GET",
      headers: {
        "api-secret": apiSecret,
        "Content-Type": "application/json",
      },
    })

    if (!response.ok) {
      console.error("[v0] Erro ao consultar transação:", response.status)
      return NextResponse.json({ error: "Erro ao consultar pagamento" }, { status: response.status })
    }

    const transaction = await response.json()

    console.log("[v0] Status da transação:", transaction.status)

    return NextResponse.json({
      success: true,
      status: transaction.status,
      transaction,
    })
  } catch (error) {
    console.error("[v0] Erro ao verificar pagamento:", error)
    return NextResponse.json({ error: "Erro ao verificar pagamento" }, { status: 500 })
  }
}
