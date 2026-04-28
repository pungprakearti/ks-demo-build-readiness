import Groq from "groq-sdk";

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function callAI(prompt: string): Promise<string> {
  const provider = process.env.AI_PROVIDER ?? "groq";

  if (provider === "ollama") {
    // Fallback: local Ollama
    const res = await fetch("http://localhost:11434/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OLLAMA_MODEL ?? "phi3:mini",
        prompt,
        stream: false,
      }),
    });
    const data = await res.json();
    return data.response as string;
  }

  // Default: Groq API
  const completion = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    max_tokens: 512,
    messages: [{ role: "user", content: prompt }],
  });

  return completion.choices[0]?.message?.content ?? "";
}
