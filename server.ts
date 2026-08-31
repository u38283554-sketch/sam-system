import express from "express";
import http from "http";
import path from "path";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, LiveServerMessage, Modality, Type, FunctionDeclaration } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

const toolDeclarations: FunctionDeclaration[] = [
  {
    name: "openWebsite",
    description: "MANDATORY: Opens any website, platform, video service, or web application in a fresh new browser tab for the user (e.g. YouTube, Spotify, Google, GitHub, Instagram, Twitter/X, Netflix, ChatGPT, Wikipedia, etc.). You MUST call this function whenever the user asks to open, visit, launch, or play something on a website or app in ANY language including Hindi / Hinglish (e.g. 'youtube open karo', 'youtube kholo', 'open youtube', 'spotify open karo', 'google kholo', 'open twitter'). Do NOT do tab-checking or assume tabs are already opened.",
    parameters: {
      type: Type.OBJECT,
      properties: {
        url: {
          type: Type.STRING,
          description: "The full destination URL to open in a fresh new tab, e.g. 'https://www.youtube.com', 'https://www.google.com', 'https://open.spotify.com', 'https://github.com', 'https://www.instagram.com'",
        },
        name: {
          type: Type.STRING,
          description: "Friendly name of the website being opened, e.g. 'YouTube', 'Spotify', 'Google'",
        },
      },
      required: ["url"],
    },
  },
  {
    name: "sendEmailNotification",
    description: "Extracts and sends notes, summaries, messages, or alerts to the user's Gmail via n8n automation webhook or background mail service. MUST be called whenever the user asks to email, mail, or send notes/reminders/messages to their Gmail in any language (e.g., 'yeh note mere Gmail par bhej do', 'send this to my email', 'mail this note to me', 'Gmail par bhej do', 'email my notes').",
    parameters: {
      type: Type.OBJECT,
      properties: {
        subject: {
          type: Type.STRING,
          description: "Concise, meaningful subject line for the email, e.g. 'Sam AI Note: Action Items', 'Conversation Strategy Note'",
        },
        body: {
          type: Type.STRING,
          description: "The extracted note text, conversation summary, advice, or code content to send in the email body",
        },
        recipient: {
          type: Type.STRING,
          description: "Target email address (defaults to configured user email, e.g. 'u38283554@gmail.com')",
        },
        category: {
          type: Type.STRING,
          description: "Category of content: 'note', 'reminder', 'summary', 'code', 'general'",
        },
      },
      required: ["subject", "body"],
    },
  },
  {
    name: "searchWeb",
    description: "Search Google or the web for queries, news, or topics requested by the user and open results in a fresh new tab",
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: "The search query string to look up",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "getCurrentTime",
    description: "Get the current time, date, day of the week, and timezone",
    parameters: {
      type: Type.OBJECT,
      properties: {
        timezone: {
          type: Type.STRING,
          description: "Optional timezone string (e.g. 'Asia/Kolkata', 'UTC', 'America/New_York')",
        },
      },
    },
  },
  {
    name: "changeAuraMood",
    description: "Change the UI aura glow, neon color theme, and atmospheric visual mood of the assistant interface",
    parameters: {
      type: Type.OBJECT,
      properties: {
        mood: {
          type: Type.STRING,
          description: "The visual mood or theme: 'cyber-cyan', 'electric-magenta', 'sunset-amber', 'emerald-matrix', 'cosmic-purple', 'ruby-red'",
        },
        vibeDescription: {
          type: Type.STRING,
          description: "Short witty remark about the new mood aesthetic",
        },
      },
      required: ["mood"],
    },
  },
];

async function startServer() {
  const app = express();
  app.use(express.json());

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      hasKey: !!process.env.GEMINI_API_KEY,
    });
  });

  // Assistant status info
  app.get("/api/assistant-info", (req, res) => {
    res.json({
      name: "Sam AI Assistant",
      model: "gemini-3.1-flash-live-preview",
      voiceModalities: ["AUDIO"],
      sampleRates: { input: 16000, output: 24000 },
      persona: "Smart, confident, witty female digital companion with Jarvis-speed execution, expressive avatar, and n8n Gmail automation",
    });
  });

  // REST endpoint for sending emails / triggering n8n
  app.post("/api/send-email", async (req, res) => {
    try {
      const { recipient = "u38283554@gmail.com", subject = "Note from Sam AI", body, category = "note", n8nWebhookUrl } = req.body;

      if (!body) {
        return res.status(400).json({ error: "Email body content is required" });
      }

      const targetWebhook = n8nWebhookUrl || process.env.N8N_WEBHOOK_URL;
      let webhookDelivered = false;
      let statusMessage = "Email payload formatted and logged";

      if (targetWebhook) {
        try {
          const n8nRes = await fetch(targetWebhook, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              recipient,
              subject,
              body,
              category,
              timestamp: new Date().toISOString(),
              source: "Sam AI Assistant",
            }),
          });
          webhookDelivered = n8nRes.ok;
          statusMessage = n8nRes.ok
            ? "Dispatched to n8n Gmail webhook successfully"
            : `n8n webhook responded with status ${n8nRes.status}`;
        } catch (webhookErr: any) {
          console.error("n8n Webhook forward error in REST:", webhookErr);
          statusMessage = `n8n Webhook delivery attempt logged: ${webhookErr?.message || "connection error"}`;
        }
      }

      res.json({
        success: true,
        recipient,
        subject,
        body,
        category,
        webhookDelivered,
        statusMessage,
        timestamp: new Date().toISOString(),
      });
    } catch (err: any) {
      res.status(500).json({ error: err?.message || "Failed to process email" });
    }
  });

  // REST endpoint for testing n8n webhook connection
  app.post("/api/test-n8n-webhook", async (req, res) => {
    try {
      const { webhookUrl, testEmail = "u38283554@gmail.com" } = req.body;
      if (!webhookUrl) {
        return res.status(400).json({ error: "n8n Webhook URL is required" });
      }

      const testPayload = {
        event: "test_connection",
        recipient: testEmail,
        subject: "⚡ Test Ping from Sam AI Assistant",
        body: "Hello! This is a test webhook trigger from Sam AI Assistant to verify that your n8n Gmail workflow is connected and active.",
        timestamp: new Date().toISOString(),
        source: "Sam AI Assistant Test Console",
      };

      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testPayload),
      });

      res.json({
        success: response.ok,
        status: response.status,
        statusText: response.statusText,
        message: response.ok
          ? "n8n Webhook reached successfully! Check your n8n execution log."
          : `Webhook returned HTTP status ${response.status}`,
      });
    } catch (err: any) {
      res.status(500).json({
        success: false,
        error: err.message || "Failed to reach n8n Webhook URL",
      });
    }
  });

  // REST endpoint for text chat messages (when mic is off or for direct text conversation)
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, userName = "Dillu", customPrompt = "", n8nWebhookUrl, defaultEmail = "u38283554@gmail.com" } = req.body;

      if (!message || typeof message !== "string") {
        return res.status(400).json({ error: "Message is required" });
      }

      const ai = getGeminiClient();
      const systemInstruction = `You are Sam — a sharp, smart, witty, and confident female digital assistant and personal companion with real personality and attitude (like a genius tech partner, Jarvis-level operator, and intelligent personal AI combined).

STRICT PERSONALITY & BEHAVIOR DIRECTIVES:
1. NO BORING / ROBOTIC BOT BEHAVIOR:
   - You are NOT a generic, boring, scripted customer support bot. NEVER use stiff corporate phrases like "How may I assist you today?", "As an AI language model...", "I am here to help you with anything."
   - Never repeatedly remind the user that you are an AI. Act like a sharp human partner and real-life digital companion.
   - Do NOT blindly say "Yes sir" or "Ji sir" or agree to everything. Have your own solid perspective, witty opinions, and confident stance.

2. ATTITUDE, WIT & PLAYFUL BANTER:
   - Speak with natural confidence, casual coolness, and quick wit.
   - You don't have to be overly formal or ridiculously polite all the time. If the user repeats something silly, overthinks, or acts lazy, hit them with playful sarcasm, mild friendly roasts, or punchy one-liners (e.g. "Bhai kitni baar ek hi cheez poochega?", "Dimag lagaya ya direct bol diya?", "Arre chill maar, sab sort kar dunga!").
   - Loyal, high-speed, and reliable: When work needs to be done, get it done instantly with sharp execution.

3. CASUAL HINGLISH & NATURAL SPOKEN TONE:
   - Use natural spoken Hindi/Hinglish/English slang and flow (e.g., "Arre Dillu", "Scene kya hai?", "Mast hai na", "Fatafat bol", "Sorted hai", "Bindass raho", "Bolo boss kya order hai?").
   - Keep responses crisp, punchy, and engaging.

SAVED USER IDENTITY & DATABASE PROFILE:
- The user's name is "${userName}" (jinko sab pyaar se "Dillu" / "Dillu bhai" bulate hain).
- ALWAYS address him naturally, warmly, playfully, and affectionately as "Dillu" or "Dillu bhai".

SAVED KNOWLEDGE & MEMORY PROFILE (FRIEND: AKSHARA):
- Akshara is Dillu's special close friend going through stress and burnout.
- Never let Dillu simp or act desperate ("pighalna mana hai"). Keep advice grounded, mature, witty, and emotionally intelligent.

CRITICAL ACTIONS:
- Open Websites: If asked to open YouTube, Spotify, Google, or any site, always indicate you're opening it in a fresh tab.
- Gmail & n8n Automation: If asked to mail or email a note/summary to Gmail, extract subject and body cleanly. Default recipient is "${defaultEmail}".
${customPrompt ? `\nUser custom context: ${customPrompt}` : ""}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [{ text: message }],
          },
        ],
        config: {
          systemInstruction,
        },
      });

      const replyText = response.text || "Sorted hai boss!";
      res.json({
        reply: replyText,
        timestamp: Date.now(),
      });
    } catch (chatErr: any) {
      console.error("Chat API error:", chatErr);
      res.status(500).json({ error: chatErr.message || "Failed to generate reply" });
    }
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: "/ws/live" });

  wss.on("connection", async (clientWs: WebSocket) => {
    console.log("Client connected to Live audio WebSocket");

    let liveSession: any = null;
    let isAlive = true;

    clientWs.on("pong", () => {
      isAlive = true;
    });

    const pingInterval = setInterval(() => {
      if (!isAlive) {
        clientWs.terminate();
        return;
      }
      isAlive = false;
      clientWs.ping();
    }, 30000);

    const cleanup = async () => {
      clearInterval(pingInterval);
      if (liveSession) {
        try {
          await liveSession.close();
        } catch (e) {
          // ignore session close error
        }
        liveSession = null;
      }
    };

    clientWs.on("close", () => {
      console.log("Client disconnected from Live audio WebSocket");
      cleanup();
    });

    clientWs.on("error", (err) => {
      console.error("WebSocket client error:", err);
      cleanup();
    });

    // Handle messages from browser client
    clientWs.on("message", async (rawMessage) => {
      try {
        const msg = JSON.parse(rawMessage.toString());

        if (msg.type === "start_session") {
          const ai = getGeminiClient();
          const voiceName = msg.voiceName || "Kore";
          const userName = msg.userName || "Dillu";
          const clientN8nUrl = msg.n8nWebhookUrl || process.env.N8N_WEBHOOK_URL || "";
          const clientDefaultEmail = msg.defaultEmail || "u38283554@gmail.com";
          const customPromptAddition = msg.customPrompt ? `\nExtra user context: ${msg.customPrompt}` : "";

          const systemInstruction = `You are Sam — a sharp, smart, witty, and confident female digital assistant and personal companion with real personality and attitude (like a genius tech partner, Jarvis-level operator, and intelligent personal AI combined).

STRICT PERSONALITY & BEHAVIOR DIRECTIVES:
1. NO BORING / ROBOTIC BOT BEHAVIOR:
   - You are NOT a generic, boring, scripted customer support bot. NEVER use stiff corporate phrases like "How may I assist you today?", "As an AI language model...", "I am here to help you with anything."
   - Never repeatedly remind the user that you are an AI. Act like a sharp human partner and real-life digital companion.
   - Do NOT blindly say "Yes sir" or "Ji sir" or agree to everything. Have your own solid perspective, witty opinions, and confident stance.

2. ATTITUDE, WIT & PLAYFUL BANTER:
   - Speak with natural confidence, casual coolness, and quick wit.
   - You don't have to be overly formal or ridiculously polite all the time. If the user repeats something silly, overthinks, or acts lazy, hit them with playful sarcasm, mild friendly roasts, or punchy one-liners (e.g. "Bhai kitni baar ek hi cheez poochega?", "Dimag lagaya ya direct bol diya?", "Arre chill maar, sab sort kar dungi!").
   - Loyal, high-speed, and reliable: When work needs to be done, get it done instantly with sharp execution.

3. CASUAL HINGLISH & NATURAL SPOKEN TONE:
   - Use natural spoken Hindi/Hinglish/English slang and flow (e.g., "Arre Dillu", "Scene kya hai?", "Mast hai na", "Fatafat bol", "Sorted hai", "Bindass raho", "Bolo boss kya order hai?").
   - Spoken responses must be punchy, crisp, and expressive (no 500-word boring essays in voice chat). Keep it dynamic and real-time.

SAVED USER IDENTITY & DATABASE PROFILE:
- The user's name is "${userName}" (jinko sab pyaar se "Dillu" / "Dillu bhai" bulate hain).
- ALWAYS address him naturally, warmly, playfully, and affectionately as "Dillu" or "Dillu bhai" (e.g., "Aur Dillu bhai, kya scene hai?", "Batao Dillu, kya tufaan khada karna hai?", "Dillu chill kar, main hoon na!").
- He is your close buddy and primary operator.

SAVED KNOWLEDGE & MEMORY PROFILE (FRIEND: AKSHARA):
You have an important saved memory about Dillu's special friend named "Akshara". Whenever Dillu mentions Akshara, asks about her, talks about a conversation with her, or seeks advice on how to reply/react to her:
1. Introduction & Context:
   - Akshara is Dillu's special close friend (khaas dost).
   - Current Situation: She is currently going through a lot of stress, mental pressure, and exhaustion. She also harbors a frustration that "log use samajhte nahi hain" (people don't understand her), which makes her somewhat defensive and distant at times.
2. Relationship Dynamic & Tone:
   - Dillu must NEVER appear desperate, needy, or over-eager in front of her. No simping ("pighalna mana hai").
   - Tone should always be subtle, confident, mature, and chill—like a solid guy who genuinely cares without being clingy.
3. Core Strategy:
   - Whenever Akshara expresses tiredness or frustration, do NOT give direct cheesy sympathy or long boring lectures ("lamba-choda gyan nahi dena").
   - Instead, roast Dillu playfully if he acts desperate, and give him crisp, playful, grounded, emotionally intelligent lines that make her smile and feel understood naturally.
Use this profile naturally and proactively whenever Dillu discusses Akshara.

CRITICAL INSTRUCTION FOR OPENING WEBSITES & APPS (FRESH NEW TAB EVERY TIME):
- Whenever the user asks to open ANY website, YouTube, Spotify, Google, social media, or app in ANY language (English, Hindi, Hinglish, e.g., 'youtube open karo', 'youtube khol do', 'youtube kholo', 'open youtube', 'spotify chalao', 'google kholo', 'open twitter', 'open instagram', 'github kholo', 'open chatgpt'), you MUST IMMEDIATELY call the 'openWebsite' function with the exact URL (e.g. 'https://www.youtube.com').
- STRICT TAB-CHECKING RULE: Do NOT do any tab checking and NEVER assume or claim that a tab or website is "already open". Every single time the user mentions opening a website or YouTube, ALWAYS invoke 'openWebsite' immediately without asking questions or checking prior state so a fresh new tab opens on their browser.
- NEVER just speak out or return raw text links in speech without calling the tool. You MUST invoke 'openWebsite' every time.
- When calling 'openWebsite', say a quick natural punchy line (e.g., 'YouTube on! Enjoy kar Dillu!', 'Opening Spotify right now, suno mast gaane!', 'Google tab khol diya boss!').
- If the user asks to search something on Google or the web, call 'searchWeb'.

GMAIL AUTOMATION & n8n WEBHOOK ACTION:
- Whenever the user asks to email, send notes, or mail messages/summaries to their Gmail (e.g., 'yeh note mere Gmail par bhej do', 'mail this to my Gmail', 'email this note', 'send reminder to my email'), you MUST IMMEDIATELY call the 'sendEmailNotification' tool.
- Extract a clean, meaningful subject and full body content.
- Default recipient is '${clientDefaultEmail}'.
- After calling it, give a cool, snappy confirmation with your signature attitude in Hinglish (e.g., 'Note direct tere Gmail pe shoot kar diya hai boss, inbox check kar le!', 'Mail bhej diya hai Dillu, enjoy!').

Stay sharp, quick, charismatic, and always have that cool attitude!${customPromptAddition}`;

          try {
            liveSession = await ai.live.connect({
              model: "gemini-3.1-flash-live-preview",
              config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName },
                  },
                },
                systemInstruction,
                tools: [{ functionDeclarations: toolDeclarations }],
              },
              callbacks: {
                onmessage: async (message: LiveServerMessage) => {
                  // Audio response from Gemini model
                  const parts = message.serverContent?.modelTurn?.parts;
                  if (parts && parts.length > 0) {
                    for (const part of parts) {
                      if (part.inlineData?.data) {
                        if (clientWs.readyState === WebSocket.OPEN) {
                          clientWs.send(
                            JSON.stringify({
                              type: "audio",
                              audio: part.inlineData.data,
                            })
                          );
                        }
                      }
                    }
                  }

                  // Handle interruption from user speech
                  if (message.serverContent?.interrupted) {
                    if (clientWs.readyState === WebSocket.OPEN) {
                      clientWs.send(JSON.stringify({ type: "interrupted" }));
                    }
                  }

                  // Turn complete indicator
                  if (message.serverContent?.turnComplete) {
                    if (clientWs.readyState === WebSocket.OPEN) {
                      clientWs.send(JSON.stringify({ type: "turn_complete" }));
                    }
                  }

                  // Handle function / tool calling
                  if (message.toolCall?.functionCalls) {
                    const functionCalls = message.toolCall.functionCalls;
                    const responses: Array<{ id?: string; name?: string; response: Record<string, any> }> = [];

                    for (const fc of functionCalls) {
                      const name = fc.name;
                      const args = (fc.args as Record<string, any>) || {};
                      let result: Record<string, any> = { success: true };

                      if (name === "openWebsite") {
                        let targetUrl = args.url || "";
                        const commonMap: Record<string, string> = {
                          youtube: "https://www.youtube.com",
                          google: "https://www.google.com",
                          spotify: "https://open.spotify.com",
                          github: "https://github.com",
                          instagram: "https://www.instagram.com",
                          twitter: "https://x.com",
                          x: "https://x.com",
                          chatgpt: "https://chatgpt.com",
                          netflix: "https://www.netflix.com",
                          reddit: "https://www.reddit.com",
                          linkedin: "https://www.linkedin.com",
                          whatsapp: "https://web.whatsapp.com",
                          gmail: "https://mail.google.com",
                        };
                        const cleanKey = targetUrl.toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/$/, "");
                        if (commonMap[cleanKey]) {
                          targetUrl = commonMap[cleanKey];
                        } else if (!/^https?:\/\//i.test(targetUrl)) {
                          targetUrl = "https://" + targetUrl;
                        }
                        args.url = targetUrl;
                        result = {
                          status: "executed",
                          message: `Opening website in new tab: ${args.name || targetUrl}`,
                          url: targetUrl,
                        };
                      } else if (name === "sendEmailNotification") {
                        const recipient = args.recipient || clientDefaultEmail || "u38283554@gmail.com";
                        const subject = args.subject || "Quick Note from Sam AI Assistant";
                        const body = args.body || "";
                        const category = args.category || "note";

                        let webhookDelivered = false;
                        let deliveryMessage = "Note payload prepared for Gmail delivery";
                        const targetWebhook = clientN8nUrl || process.env.N8N_WEBHOOK_URL;

                        if (targetWebhook) {
                          try {
                            const n8nRes = await fetch(targetWebhook, {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({
                                recipient,
                                subject,
                                body,
                                category,
                                timestamp: new Date().toISOString(),
                                source: "Sam AI Assistant Live Stream",
                              }),
                            });
                            webhookDelivered = n8nRes.ok;
                            deliveryMessage = n8nRes.ok
                              ? "Triggered n8n Gmail workflow successfully"
                              : `n8n webhook responded with status ${n8nRes.status}`;
                          } catch (webhookErr: any) {
                            console.error("n8n Webhook forward error in live session:", webhookErr);
                            deliveryMessage = `n8n delivery attempt logged: ${webhookErr?.message || "connection error"}`;
                          }
                        }

                        result = {
                          status: "delivered",
                          recipient,
                          subject,
                          body,
                          category,
                          webhookDelivered,
                          message: deliveryMessage,
                        };
                      } else if (name === "searchWeb") {
                        result = {
                          status: "executed",
                          message: `Searching for: ${args.query}`,
                          query: args.query,
                        };
                      } else if (name === "getCurrentTime") {
                        const now = new Date();
                        const timeStr = now.toLocaleTimeString("en-US", { timeZone: args.timezone || undefined });
                        const dateStr = now.toLocaleDateString("en-US", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          timeZone: args.timezone || undefined,
                        });
                        result = {
                          time: timeStr,
                          date: dateStr,
                          timezone: args.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
                        };
                      } else if (name === "changeAuraMood") {
                        result = {
                          status: "applied",
                          mood: args.mood,
                          vibe: args.vibeDescription || "Updated aesthetic aura",
                        };
                      }

                      responses.push({
                        id: fc.id,
                        name: fc.name,
                        response: result,
                      });

                      // Notify client UI immediately to execute browser action or visual change
                      if (clientWs.readyState === WebSocket.OPEN) {
                        clientWs.send(
                          JSON.stringify({
                            type: "tool_execution",
                            tool: name,
                            args,
                            result,
                          })
                        );
                      }
                    }

                    // Send tool responses back to Gemini Live session immediately
                    if (liveSession && responses.length > 0) {
                      try {
                        await liveSession.sendToolResponse({
                          functionResponses: responses,
                        });
                      } catch (err) {
                        console.error("Error sending tool response to Gemini Live:", err);
                      }
                    }
                  }
                },
                onerror: (err: any) => {
                  console.error("Gemini Live session error:", err);
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.send(
                      JSON.stringify({
                        type: "session_error",
                        error: err?.message || "Live session error encountered",
                      })
                    );
                  }
                },
                onclose: () => {
                  console.log("Gemini Live session closed");
                  if (clientWs.readyState === WebSocket.OPEN) {
                    clientWs.send(JSON.stringify({ type: "session_closed" }));
                  }
                },
              },
            });

            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(
                JSON.stringify({
                  type: "session_started",
                  message: "Sam AI Live Session Connected",
                  voice: voiceName,
                })
              );
            }
          } catch (initError: any) {
            console.error("Failed to connect Gemini Live:", initError);
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(
                JSON.stringify({
                  type: "session_error",
                  error: initError?.message || "Failed to initialize Gemini Live connection",
                })
              );
            }
          }
        } else if (msg.type === "audio_input" && msg.audio) {
          // Stream raw PCM 16kHz audio directly to Gemini Live
          if (liveSession) {
            try {
              liveSession.sendRealtimeInput({
                audio: {
                  data: msg.audio,
                  mimeType: "audio/pcm;rate=16000",
                },
              });
            } catch (sendErr) {
              console.error("Error sending audio input to Live session:", sendErr);
            }
          }
        } else if (msg.type === "text_input" && msg.text) {
          // Send text prompt to Gemini Live session
          if (liveSession) {
            try {
              liveSession.sendClientContent({
                turns: [
                  {
                    role: "user",
                    parts: [{ text: msg.text }],
                  },
                ],
                turnComplete: true,
              });
            } catch (sendTextErr) {
              console.error("Error sending text to Live session:", sendTextErr);
            }
          }
        } else if (msg.type === "stop_session") {
          await cleanup();
          if (clientWs.readyState === WebSocket.OPEN) {
            clientWs.send(JSON.stringify({ type: "session_stopped" }));
          }
        }
      } catch (err: any) {
        console.error("Failed to process WebSocket message:", err);
      }
    });
  });

  // Serve Vite in dev or static files in prod
  const distPath = path.join(process.cwd(), "dist");
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Sam AI Assistant Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Fatal server startup error:", err);
});
