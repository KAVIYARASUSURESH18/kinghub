import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, chatMessagesTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

function generateAIResponse(message: string): string {
  const msg = message.toLowerCase();

  if (msg.includes("java") || msg.includes("class") || msg.includes("oop")) {
    return `Great question about Java! Here's a quick overview:\n\n\`\`\`java\npublic class HelloWorld {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}\n\`\`\`\n\nJava is an object-oriented language. Key concepts include classes, inheritance, polymorphism, and encapsulation. Would you like me to explain any specific concept?`;
  }

  if (msg.includes("movie") || msg.includes("film") || msg.includes("recommend")) {
    return `Here are some highly-rated movies you might enjoy:\n\n🎬 **Action**: John Wick, Mad Max: Fury Road\n🎬 **Sci-Fi**: Dune, Inception, Interstellar\n🎬 **Thriller**: Parasite, Gone Girl\n🎬 **Animation**: Spider-Man: Into the Spider-Verse\n\nWhat genre are you in the mood for? I can give more specific recommendations!`;
  }

  if (msg.includes("game") || msg.includes("gaming") || msg.includes("play")) {
    return `Here are some top games right now:\n\n🎮 **PC**: Baldur's Gate 3, Cyberpunk 2077 2.0\n🎮 **PlayStation**: Spider-Man 2, God of War Ragnarök\n🎮 **Xbox**: Halo Infinite, Forza Horizon 5\n🎮 **Mobile**: Genshin Impact, PUBG Mobile\n\nWhat platform do you play on? I'll tailor my recommendations!`;
  }

  if (msg.includes("course") || msg.includes("learn") || msg.includes("study")) {
    return `Here are some great learning paths on KingHub:\n\n📚 **Web Development**: HTML → CSS → JavaScript → React\n📚 **AI/ML**: Python → NumPy → TensorFlow\n📚 **Cybersecurity**: Networking basics → Linux → Ethical Hacking\n📚 **Data Structures**: Arrays → Trees → Graphs → DP\n\nWhat would you like to learn? I can create a study plan for you!`;
  }

  if (msg.includes("dsa") || msg.includes("algorithm") || msg.includes("data structure")) {
    return `Let me help with DSA!\n\nCommon topics:\n- **Arrays & Strings**: Two pointers, sliding window\n- **Trees**: BFS, DFS, Binary Search Tree\n- **Graphs**: Dijkstra, BFS, DFS\n- **Dynamic Programming**: Memoization, tabulation\n\nWhich topic would you like to practice? I can give you example problems and solutions!`;
  }

  if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey")) {
    return `Hello! I'm KingHub AI, your intelligent assistant. I can help you with:\n\n- 💻 **Coding** (Java, Python, C++, JavaScript)\n- 📚 **DSA** questions and explanations\n- 🎬 **Movie** recommendations\n- 🎮 **Game** suggestions\n- 📖 **Study** planning and course guidance\n\nWhat can I help you with today?`;
  }

  if (msg.includes("python")) {
    return `Python is a fantastic language! Here's a quick example:\n\n\`\`\`python\n# A simple function\ndef greet(name: str) -> str:\n    return f"Hello, {name}!"\n\nprint(greet("KingHub"))\n\`\`\`\n\nPython is great for AI/ML, web development (Django/Flask), data science, and automation. What specific aspect would you like to explore?`;
  }

  if (msg.includes("quiz") || msg.includes("test") || msg.includes("question")) {
    return `Here's a quick quiz question!\n\n**Question**: What is the time complexity of binary search?\n\nA) O(n)\nB) O(log n) ✓\nC) O(n²)\nD) O(1)\n\n**Answer**: B) O(log n) — Binary search repeatedly divides the search space in half.\n\nWant more quiz questions? Tell me the topic!`;
  }

  return `I'm KingHub AI, your all-in-one assistant! I can help with:\n\n💻 **Coding Help** — Java, Python, C++, JavaScript, and more\n📊 **DSA** — Data structures, algorithms, problem solving\n🎬 **Entertainment** — Movie & game recommendations\n📚 **Learning** — Course guidance and study plans\n🧠 **Study Tools** — Summaries, quizzes, explanations\n\nJust ask me anything! What would you like to know?`;
}

router.get("/chatbot/history", requireAuth, async (req, res): Promise<void> => {
  const messages = await db
    .select()
    .from(chatMessagesTable)
    .where(eq(chatMessagesTable.userId, req.user!.userId))
    .orderBy(chatMessagesTable.createdAt)
    .limit(100);
  res.json(messages.map((m) => ({
    ...m,
    createdAt: m.createdAt.toISOString(),
  })));
});

router.post("/chatbot/message", requireAuth, async (req, res): Promise<void> => {
  const { message } = req.body;
  if (!message || typeof message !== "string") {
    res.status(400).json({ error: "Message is required" });
    return;
  }

  const [userMsg] = await db
    .insert(chatMessagesTable)
    .values({ userId: req.user!.userId, role: "user", content: message })
    .returning();

  const aiContent = generateAIResponse(message);

  const [aiMsg] = await db
    .insert(chatMessagesTable)
    .values({ userId: req.user!.userId, role: "assistant", content: aiContent })
    .returning();

  res.json({
    message: { ...userMsg, createdAt: userMsg.createdAt.toISOString() },
    reply: { ...aiMsg, createdAt: aiMsg.createdAt.toISOString() },
  });
});

export default router;
