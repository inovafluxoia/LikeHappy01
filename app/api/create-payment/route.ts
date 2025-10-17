import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customer, totalAmount } = body

    if (!customer || !totalAmount) {
      return NextResponse.json({ error: "Dados incompletos" }, { status: 400 })
    }

    const apiSecret = process.env.LIRAPAY_API_SECRET

    if (!apiSecret) {
      console.error("[v0] LIRAPAY_API_SECRET não configurado")
      return NextResponse.json({ error: "Configuração de pagamento inválida" }, { status: 500 })
    }

    let webhookUrl: string

    // Strategy 1: Use VERCEL_URL (automatically available in Vercel deployments)
    if (process.env.VERCEL_URL) {
      webhookUrl = `https://${process.env.VERCEL_URL}/api/webhook`
      console.log("[v0] Usando VERCEL_URL para webhook:", webhookUrl)
    }
    // Strategy 2: Use host header from request
    else {
      const host = request.headers.get("host")
      if (host) {
        const protocol = host.includes("localhost") ? "http" : "https"
        webhookUrl = `${protocol}://${host}/api/webhook`
        console.log("[v0] Usando host header para webhook:", webhookUrl)
      } else {
        console.error("[v0] Não foi possível determinar a URL base da aplicação")
        return NextResponse.json({ error: "Não foi possível determinar o host da aplicação" }, { status: 500 })
      }
    }

    // Validate webhook URL format
    try {
      new URL(webhookUrl)
    } catch (urlError) {
      console.error("[v0] Webhook URL inválida:", webhookUrl)
      return NextResponse.json({ error: "URL de webhook inválida" }, { status: 500 })
    }

    console.log("[v0] Webhook URL final:", webhookUrl)
    console.log("[v0] Criando transação LiraPay:", { totalAmount, webhookUrl })

    const transactionPayload = {
      external_id: `likehappy-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      total_amount: totalAmount,
      payment_method: "PIX",
      webhook_url: webhookUrl,
      items: [
        {
          id: "likehappy-access",
          title: "LikeHappy - Acesso Total",
          description: "Acesso ilimitado a +5.000 paisagens das 7 Maravilhas do Mundo",
          price: totalAmount,
          quantity: 1,
          is_physical: false,
        },
      ],
      ip: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "0.0.0.0",
      customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone || "00000000000",
        document_type: "CPF",
        document: customer.document,
      },
    }

    console.log("[v0] Payload da transação:", JSON.stringify(transactionPayload, null, 2))

    const response = await fetch("https://api.lirapaybr.com/v1/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "api-secret": apiSecret,
      },
      body: JSON.stringify(transactionPayload),
    })

    const data = await response.json()

    console.log("[v0] Resposta LiraPay:", JSON.stringify(data, null, 2))

    if (!response.ok) {
      console.error("[v0] Erro na API LiraPay:", data)
      return NextResponse.json({ error: "Erro ao criar pagamento", details: data }, { status: response.status })
    }

    return NextResponse.json({
      success: true,
      transaction: {
        id: data.id,
        external_id: data.external_id,
        status: data.status,
        pixPayload: data.pix?.payload,
        totalValue: data.total_value,
      },
    })
  } catch (error) {
    console.error("[v0] Erro ao criar pagamento:", error)
    return NextResponse.json({ error: "Erro interno ao processar pagamento" }, { status: 500 })
  }
}
