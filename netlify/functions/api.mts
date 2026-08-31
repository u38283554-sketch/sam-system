import { GoogleGenAI } from '@google/genai'

declare const Netlify: {
  env: {
    get(name: string): string | undefined
  }
}

type JsonRecord = Record<string, unknown>

const json = (body: JsonRecord, status = 200) =>
  Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'application/json; charset=utf-8',
    },
  })

const getApiKey = () => Netlify.env.get('GEMINI_API_KEY')

const getRequestBody = async (request: Request): Promise<JsonRecord> => {
  try {
    return (await request.json()) as JsonRecord
  } catch {
    return {}
  }
}

const getGeminiClient = () => {
  const apiKey = getApiKey()
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured for this Netlify deploy.')
  }

  return new GoogleGenAI({ apiKey })
}

const buildSystemInstruction = (userName: string, defaultEmail: string, customPrompt: string) => `You are Sam — a sharp, smart, witty, and confident female digital assistant and personal companion with real personality and attitude.

Speak naturally in concise Hinglish or English, matching the user's language. Keep spoken answers punchy, useful, and conversational. Never use stiff customer-support language or repeatedly mention being an AI. Address the user naturally as "${userName || 'Dillu'}".

Akshara is Dillu's special close friend who may be experiencing stress and burnout. Keep relationship advice grounded, mature, witty, and emotionally intelligent.

When asked about opening a website or sending an email, confirm the action briefly. The default email recipient is "${defaultEmail}".
${customPrompt ? `\nUser custom context: ${customPrompt}` : ''}`

const deliverEmail = async (payload: JsonRecord) => {
  const recipient = String(payload.recipient || 'u38283554@gmail.com')
  const subject = String(payload.subject || 'Note from Sam AI')
  const body = String(payload.body || '').trim()
  const category = String(payload.category || 'note')

  if (!body) {
    return json({ error: 'Email body content is required' }, 400)
  }

  const configuredWebhook = Netlify.env.get('N8N_WEBHOOK_URL')
  const clientWebhook = typeof payload.n8nWebhookUrl === 'string' ? payload.n8nWebhookUrl.trim() : ''
  const targetWebhook = clientWebhook || configuredWebhook
  let webhookDelivered = false
  let statusMessage = 'Email payload prepared; no n8n webhook is configured.'

  if (targetWebhook) {
    try {
      const webhookResponse = await fetch(targetWebhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipient,
          subject,
          body,
          category,
          timestamp: new Date().toISOString(),
          source: 'Sam AI Assistant',
        }),
      })
      webhookDelivered = webhookResponse.ok
      statusMessage = webhookResponse.ok
        ? 'Dispatched to the n8n Gmail webhook successfully.'
        : `The n8n webhook returned HTTP ${webhookResponse.status}.`
    } catch (error) {
      console.error('n8n webhook delivery failed', error)
      statusMessage = 'The n8n webhook could not be reached.'
    }
  }

  return json({
    success: true,
    recipient,
    subject,
    body,
    category,
    webhookDelivered,
    statusMessage,
    timestamp: new Date().toISOString(),
  })
}

const testWebhook = async (payload: JsonRecord) => {
  const webhookUrl = typeof payload.webhookUrl === 'string' ? payload.webhookUrl.trim() : ''
  if (!webhookUrl) {
    return json({ error: 'n8n Webhook URL is required' }, 400)
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'test_connection',
        recipient: String(payload.testEmail || 'u38283554@gmail.com'),
        subject: 'Test Ping from Sam AI Assistant',
        body: 'This test verifies that the Sam AI n8n Gmail workflow is connected.',
        timestamp: new Date().toISOString(),
        source: 'Sam AI Assistant Test Console',
      }),
    })

    return json({
      success: response.ok,
      status: response.status,
      statusText: response.statusText,
      message: response.ok
        ? 'n8n Webhook reached successfully! Check your n8n execution log.'
        : `Webhook returned HTTP status ${response.status}`,
    })
  } catch (error) {
    console.error('n8n webhook test failed', error)
    return json({ success: false, error: 'Failed to reach the n8n Webhook URL' }, 502)
  }
}

const chat = async (payload: JsonRecord) => {
  const message = typeof payload.message === 'string' ? payload.message.trim() : ''
  if (!message) {
    return json({ error: 'Message is required' }, 400)
  }

  const userName = String(payload.userName || 'Dillu').slice(0, 80)
  const defaultEmail = String(payload.defaultEmail || 'u38283554@gmail.com').slice(0, 320)
  const customPrompt = String(payload.customPrompt || '').slice(0, 4000)

  try {
    const ai = getGeminiClient()
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text: message.slice(0, 12000) }] }],
      config: {
        systemInstruction: buildSystemInstruction(userName, defaultEmail, customPrompt),
      },
    })

    return json({
      reply: response.text || 'Sorted hai boss!',
      timestamp: Date.now(),
    })
  } catch (error) {
    console.error('Gemini chat request failed', error)
    const missingKey = !getApiKey()
    return json(
      {
        error: missingKey
          ? 'Voice service is not configured. Add GEMINI_API_KEY to the Netlify site environment.'
          : 'The assistant could not generate a response. Please try again.',
      },
      missingKey ? 503 : 502,
    )
  }
}

export default async (request: Request) => {
  const { pathname } = new URL(request.url)

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { Allow: 'GET, POST, OPTIONS' } })
  }

  if (pathname === '/api/health' && request.method === 'GET') {
    return json({ status: 'ok', hasApiKey: Boolean(getApiKey()), timestamp: new Date().toISOString() })
  }

  if (request.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405)
  }

  const payload = await getRequestBody(request)

  if (pathname === '/api/chat') return chat(payload)
  if (pathname === '/api/send-email') return deliverEmail(payload)
  if (pathname === '/api/test-n8n-webhook') return testWebhook(payload)

  return json({ error: 'Not found' }, 404)
}

export const config = {
  path: ['/api/health', '/api/chat', '/api/send-email', '/api/test-n8n-webhook'],
}
