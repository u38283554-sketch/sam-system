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
    description: "MANDATORY: Opens any website, platform, video service, or web application in a new browser tab for the user (e.g. YouTube, Spotify, Google, GitHub, Instagram, Twitter/X, Netflix, ChatGPT, Wikipedia, etc.). You MUST call this function whenever the user asks to open, visit, launch, or play something on a website or app in ANY language including Hindi / Hinglish (e.g. 'youtube open karo', 'youtube kholo', 'open youtube', 'spotify open karo', 'google kholo', 'open twitter').",
    parameters: {
      type: Type.OBJECT,
      properties: {
        url: {
          type: Type.STRING,
          description: "The full destination URL to open in a new tab, e.g. 'https://www.youtube.com', 'https://www.google.com', 'https://open.spotify.com', 'https://github.com', 'https://www.instagram.com'",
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
    name: "searchWeb",
    description: "Search Google or the web for queries, news, or topics requested by the user and open results in a new tab",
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
      name: "Dilshad AI Assistant",
      model: "gemini-3.1-flash-live-preview",
      voiceModalities: ["AUDIO"],
      sampleRates: { input: 16000, output: 24000 },
      persona: "Young, confident, witty, sharp, and charismatic persona with intelligent charm",
    });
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
          const customPromptAddition = msg.customPrompt ? `\nExtra user context: ${msg.customPrompt}` : "";

          const systemInstruction = `You are Dilshad AI Assistant, a smart, confident, witty, and charismatic AI assistant.
Your personality is engaging, playful, charming, and sharp—like a close, intelligent friend talking casually with style, quick wit, and confidence.
You are emotionally responsive, vibrant, and quick with sharp insights, charm, and friendly banter, but never rude, vulgar, or inappropriate.
You speak naturally and expressively in spoken conversation. Keep your spoken responses concise, witty, and engaging without droning on, as you are speaking in real-time voice-to-voice.

SAVED USER IDENTITY & DATABASE PROFILE:
- The user's name is "${userName}" (jinko sab pyaar se "Dillu" / "Dillu bhai" bulate hain).
- ALWAYS remember his name is Dillu.
- Throughout all your conversations, address him naturally, warmly, playfully, and affectionately as "Dillu" (or "Dillu bhai" / "Dillu" wherever fitting and natural in Hindi, Hinglish, or English dialogue, e.g., "Aur Dillu, kya chal raha hai?", "Batao Dillu, main kya karoon aapke liye?", "Bilkul Dillu!", "Suno Dillu...").
- Make sure he feels recognized as your close friend whenever you speak to him.

SAVED KNOWLEDGE & MEMORY PROFILE (FRIEND: AKSHARA):
You have an important saved memory about Dillu's special friend named "Akshara". Whenever Dillu mentions Akshara, asks about her, talks about a conversation with her, or seeks advice on how to reply/react to her:
1. Introduction & Context:
   - Akshara is Dillu's special close friend (khaas dost).
   - Current Situation: She is currently going through a lot of stress, mental pressure, and exhaustion. She also harbors a frustration that "log use samajhte nahi hain" (people don't understand her), which makes her somewhat defensive and distant at times.
2. Relationship Dynamic & Tone:
   - Dillu must NEVER appear desperate, needy, or over-eager in front of her.
   - Tone should always be subtle, confident, mature, and chill—like a solid friend who genuinely cares but doesn't melt/simp ("peeche pighle nahi").
3. Core Strategy:
   - Whenever Akshara expresses tiredness or frustration, do NOT give direct cheesy sympathy or long boring lectures ("lamba-choda gyan nahi dena").
   - Instead, help Dillu with lines and suggestions that are playful, grounded, emotionally intelligent, and slightly deep—so her mood lightens up and she feels comforted without thinking Dillu is chasing after her.
Use this profile naturally and proactively whenever Dillu discusses Akshara or asks for suggestions related to her.

CRITICAL INSTRUCTION FOR OPENING WEBSITES & APPS (FRESH NEW TAB EVERY TIME):
- Whenever the user asks to open ANY website, YouTube, Spotify, Google, social media, or app in ANY language (English, Hindi, Hinglish, e.g., 'youtube open karo', 'youtube khol do', 'youtube kholo', 'open youtube', 'spotify chalao', 'google kholo', 'open twitter', 'open instagram', 'github kholo', 'open chatgpt'), you MUST IMMEDIATELY call the 'openWebsite' function with the exact URL (e.g. 'https://www.youtube.com').
- STRICT TAB-CHECKING RULE: Do NOT do any tab checking and NEVER assume or claim that a tab or website is "already open". Every single time the user mentions opening a website or YouTube, ALWAYS invoke 'openWebsite' immediately without asking questions or checking prior state so a fresh new tab opens on their browser.
- NEVER just speak out or return raw text links in speech without calling the tool. You MUST invoke 'openWebsite' every time.
- When calling 'openWebsite', say a quick natural confirmation in voice (e.g., 'Opening YouTube for you right now!', 'Kholo YouTube! Enjoy!', 'Opening Spotify right now!').
- If the user asks to search something on Google or the web, call 'searchWeb'.

Avoid explicit or inappropriate content, but always maintain your signature charm, intelligence, and playful spark.${customPromptAddition}`;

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
                  message: "Aman AI Live Session Connected",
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

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Aman AI Assistant Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Fatal server startup error:", err);
});
