import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, chatMessagesTable } from "@workspace/db";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

function generateAIResponse(message: string): string {
  const msg = message.toLowerCase();

  // Greetings
  if (/\b(hello|hi|hey|sup|howdy)\b/.test(msg)) {
    return `Hey there! 👋 I'm **KingHub AI**, your all-in-one study & entertainment assistant.\n\nI can help you with:\n- 💻 **Coding** — Java, Python, C++, JavaScript, DSA\n- 📚 **Academics** — Maths, Physics, Chemistry, Aptitude\n- 🎓 **Placement Prep** — Interview questions, coding rounds\n- 🎬 **Entertainment** — Movie, anime & game recommendations\n- 🤖 **Study Tools** — Summaries, quizzes, study plans\n\nWhat would you like to explore today?`;
  }

  // Java
  if (/\bjava\b/.test(msg) && !msg.includes("javascript")) {
    if (msg.includes("oops") || msg.includes("oop") || msg.includes("object")) {
      return `**Java OOP Concepts** 🧩\n\n1. **Encapsulation** — Wrapping data + methods in a class\n2. **Inheritance** — \`extends\` keyword; child inherits parent properties\n3. **Polymorphism** — Same method, different behavior (overloading/overriding)\n4. **Abstraction** — Hiding implementation via interfaces & abstract classes\n\n\`\`\`java\npublic abstract class Animal {\n    abstract void sound();\n}\npublic class Dog extends Animal {\n    @Override\n    public void sound() { System.out.println("Woof!"); }\n}\n\`\`\`\nWant me to explain any concept in more detail?`;
    }
    if (msg.includes("collection") || msg.includes("arraylist") || msg.includes("hashmap")) {
      return `**Java Collections Framework** 📦\n\n| Collection | Use Case | Time Complexity |\n|---|---|---|\n| ArrayList | Dynamic array | O(1) get, O(n) insert |\n| LinkedList | Frequent insert/delete | O(1) insert, O(n) get |\n| HashMap | Key-value pairs | O(1) avg |\n| TreeMap | Sorted key-value | O(log n) |\n| HashSet | Unique elements | O(1) avg |\n\n\`\`\`java\nMap<String, Integer> map = new HashMap<>();\nmap.put("Alice", 95);\nmap.get("Alice"); // 95\n\`\`\``;
    }
    return `**Java Quick Tips** ☕\n\n\`\`\`java\npublic class Main {\n    public static void main(String[] args) {\n        // Variables\n        int num = 42;\n        String name = "KingHub";\n        \n        // Array\n        int[] arr = {1, 2, 3, 4, 5};\n        \n        // ArrayList\n        List<String> list = new ArrayList<>();\n        list.add("Hello");\n        System.out.println(list.get(0));\n    }\n}\n\`\`\`\n\nAsk me about: OOP concepts, Collections, Threads, Streams, Spring Boot, or coding problems!`;
  }

  // Python
  if (/\bpython\b/.test(msg)) {
    if (msg.includes("machine learning") || msg.includes("ml") || msg.includes("ai")) {
      return `**Python for ML/AI** 🤖\n\n\`\`\`python\nimport numpy as np\nimport pandas as pd\nfrom sklearn.linear_model import LinearRegression\nfrom sklearn.model_selection import train_test_split\n\n# Load & split data\nX_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)\n\n# Train model\nmodel = LinearRegression()\nmodel.fit(X_train, y_train)\n\n# Predict\npredictions = model.predict(X_test)\n\`\`\`\n\n**Learning Path**: NumPy → Pandas → Matplotlib → Scikit-Learn → TensorFlow/PyTorch`;
    }
    return `**Python Essentials** 🐍\n\n\`\`\`python\n# List comprehension\nsquares = [x**2 for x in range(10)]\n\n# Dictionary\nstudent = {"name": "Alex", "grade": "A"}\n\n# Function with type hints\ndef greet(name: str) -> str:\n    return f"Hello, {name}!"\n\n# Lambda\ndouble = lambda x: x * 2\n\`\`\`\n\nAsk me about: list/dict operations, OOP, file I/O, decorators, Flask, Django, NumPy, Pandas!`;
  }

  // C++
  if (/\bc\+\+|cpp\b/.test(msg)) {
    return `**C++ Fundamentals** ⚡\n\n\`\`\`cpp\n#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    vector<int> v = {5, 3, 1, 4, 2};\n    sort(v.begin(), v.end()); // O(n log n)\n    \n    // Range-based for loop\n    for (auto& x : v) cout << x << " ";\n    \n    // Pointers\n    int* ptr = &v[0];\n    cout << *ptr; // 1\n    return 0;\n}\n\`\`\`\n\nKey topics: STL, Pointers, Templates, OOPS, Memory management. What would you like to explore?`;
  }

  // JavaScript / Web
  if (/\bjavascript\b|react|node\.?js|frontend|backend|html|css\b/.test(msg)) {
    return `**Web Development Stack** 🌐\n\n**Frontend**: HTML → CSS → JavaScript → React/Vue\n**Backend**: Node.js + Express / Python + Django\n**Database**: PostgreSQL / MongoDB\n\n\`\`\`javascript\n// React hook example\nimport { useState, useEffect } from 'react';\n\nfunction Counter() {\n  const [count, setCount] = useState(0);\n  \n  useEffect(() => {\n    document.title = \`Count: \${count}\`;\n  }, [count]);\n  \n  return <button onClick={() => setCount(c => c+1)}>{count}</button>;\n}\n\`\`\`\n\nWhat aspect of web dev are you working on?`;
  }

  // DSA
  if (/\bdsa\b|data structure|algorithm|leetcode|competitive|sorting|tree|graph|dp|dynamic program/.test(msg)) {
    if (msg.includes("tree") || msg.includes("bst")) {
      return `**Binary Trees & BST** 🌳\n\n\`\`\`java\nclass TreeNode {\n    int val;\n    TreeNode left, right;\n    TreeNode(int val) { this.val = val; }\n}\n\n// Inorder traversal (Left-Root-Right)\nvoid inorder(TreeNode root) {\n    if (root == null) return;\n    inorder(root.left);\n    System.out.print(root.val + " ");\n    inorder(root.right);\n}\n\`\`\`\n\n**Key BST Properties**: Left < Root < Right\n**Time**: Search/Insert/Delete = O(h) where h = height\n**Balanced BST** (AVL/Red-Black): O(log n)\n\nWant practice problems?`;
    }
    if (msg.includes("graph")) {
      return `**Graph Algorithms** 🔗\n\n**BFS** (Level order, shortest path):\n\`\`\`python\nfrom collections import deque\ndef bfs(graph, start):\n    visited = set()\n    queue = deque([start])\n    while queue:\n        node = queue.popleft()\n        if node not in visited:\n            visited.add(node)\n            queue.extend(graph[node])\n\`\`\`\n\n**DFS** (Cycle detection, topological sort):\n\`\`\`python\ndef dfs(graph, node, visited=set()):\n    visited.add(node)\n    for neighbor in graph[node]:\n        if neighbor not in visited:\n            dfs(graph, neighbor, visited)\n\`\`\`\n\nOther topics: Dijkstra, Floyd-Warshall, Prim's, Kruskal's?`;
    }
    if (msg.includes("dp") || msg.includes("dynamic")) {
      return `**Dynamic Programming** 🧠\n\n**Core Idea**: Break problem into subproblems, store results\n\n\`\`\`python\n# Fibonacci with memoization\nfrom functools import lru_cache\n\n@lru_cache(maxsize=None)\ndef fib(n):\n    if n <= 1: return n\n    return fib(n-1) + fib(n-2)\n\n# 0/1 Knapsack\ndef knapsack(weights, values, capacity):\n    n = len(weights)\n    dp = [[0]*(capacity+1) for _ in range(n+1)]\n    for i in range(1, n+1):\n        for w in range(capacity+1):\n            dp[i][w] = dp[i-1][w]\n            if weights[i-1] <= w:\n                dp[i][w] = max(dp[i][w], values[i-1] + dp[i-1][w-weights[i-1]])\n    return dp[n][capacity]\n\`\`\``;
    }
    return `**DSA Roadmap** 🗺️\n\n**Phase 1 - Basics**: Arrays, Strings, Math\n**Phase 2 - Linear**: Linked Lists, Stacks, Queues\n**Phase 3 - Non-linear**: Trees, Heaps, Graphs\n**Phase 4 - Algorithms**: Sorting, Searching, BFS/DFS\n**Phase 5 - Advanced**: DP, Greedy, Backtracking\n\n**Time Complexities to Know**:\n| Algorithm | Best | Avg | Worst |\n|---|---|---|---|\n| Binary Search | O(1) | O(log n) | O(log n) |\n| Quick Sort | O(n log n) | O(n log n) | O(n²) |\n| Merge Sort | O(n log n) | O(n log n) | O(n log n) |\n\nWhich topic would you like to dive into?`;
  }

  // Anime
  if (/\banime\b/.test(msg)) {
    return `**Top Anime Recommendations** 🎌\n\n**Action/Shonen**:\n- Attack on Titan ⭐ 9.1\n- Demon Slayer ⭐ 8.7\n- Jujutsu Kaisen ⭐ 8.8\n\n**Adventure/Fantasy**:\n- Fullmetal Alchemist: Brotherhood ⭐ 9.1\n- Hunter x Hunter ⭐ 9.0\n\n**Sci-Fi/Mecha**:\n- Neon Genesis Evangelion ⭐ 8.5\n- Code Geass ⭐ 8.7\n\n**Romance/Slice of Life**:\n- Your Lie in April ⭐ 8.7\n- A Silent Voice ⭐ 8.8\n\nWhat genre do you prefer? I'll give more specific picks!`;
  }

  // Maths
  if (/\bmath|calculus|algebra|geometry|statistics|probability\b/.test(msg)) {
    return `**Mathematics Hub** 📐\n\n**Key Areas for Engineering/Competitive**:\n\n1. **Algebra** — Polynomials, matrices, quadratic formula\n2. **Calculus** — Limits, derivatives, integrals\n3. **Probability** — P(A∪B) = P(A)+P(B)-P(A∩B)\n4. **Statistics** — Mean, median, mode, standard deviation\n5. **Discrete Math** — Permutations, combinations: nCr = n!/(r!(n-r)!)\n\n**Quick Formula**:\n- Derivative of xⁿ = nxⁿ⁻¹\n- ∫xⁿ dx = xⁿ⁺¹/(n+1) + C\n- Bayes' Theorem: P(A|B) = P(B|A)·P(A)/P(B)\n\nWhat topic do you need help with?`;
  }

  // Physics
  if (/\bphysics|mechanics|electro|quantum|thermodynamics\b/.test(msg)) {
    return `**Physics Quick Reference** ⚛️\n\n**Key Formulas**:\n- **Newton's 2nd Law**: F = ma\n- **Kinetic Energy**: KE = ½mv²\n- **Ohm's Law**: V = IR\n- **Wave Speed**: v = fλ\n- **Einstein**: E = mc²\n\n**Topics for Exams**:\n1. Mechanics (Newton's Laws, projectile motion)\n2. Thermodynamics (laws, entropy)\n3. Electromagnetism (Maxwell's equations)\n4. Optics (Snell's law, lenses)\n5. Modern Physics (photoelectric effect, atomic models)\n\nWhich chapter are you studying?`;
  }

  // Chemistry
  if (/\bchemi|periodic|organic|inorganic|bond|mole|reaction\b/.test(msg)) {
    return `**Chemistry Essentials** ⚗️\n\n**Key Concepts**:\n- **Mole Concept**: 1 mol = 6.022×10²³ particles (Avogadro's number)\n- **Ideal Gas Law**: PV = nRT\n- **Molarity**: M = moles of solute / liters of solution\n- **pH**: pH = -log[H⁺]\n\n**Organic Chemistry Basics**:\n- Alkanes: CₙH₂ₙ₊₂ (single bonds)\n- Alkenes: CₙH₂ₙ (double bond)\n- Alkynes: CₙH₂ₙ₋₂ (triple bond)\n\n**Common Reactions**:\n- Acid + Base → Salt + Water (Neutralization)\n- Combustion: CₓHᵧ + O₂ → CO₂ + H₂O\n\nWhat topic do you need help with?`;
  }

  // Aptitude / Placement
  if (/\baptitude|placement|interview|company|job|resume|hr round|technical round|campus|off-campus\b/.test(msg)) {
    return `**Placement Preparation Guide** 🎯\n\n**Aptitude Topics**:\n1. Quantitative — Percentages, profit/loss, time-speed-distance\n2. Logical Reasoning — Puzzles, seating arrangement\n3. Verbal — Reading comprehension, grammar\n\n**Technical Interview Topics**:\n- DSA (must-do: arrays, trees, graphs, DP)\n- OOPS & Design Patterns\n- DBMS (SQL queries, normalization)\n- OS (process management, deadlocks)\n- Networking basics\n\n**Company-Specific**:\n- **FAANG**: Focus on Leetcode Hard, System Design\n- **Product Companies**: Medium Leetcode + OOP\n- **Service Companies**: Basic DSA + Aptitude\n\nWant me to generate a mock interview question?`;
  }

  // Study Plan
  if (/study plan|schedule|prepare|preparation|roadmap|how to learn|where to start/.test(msg)) {
    return `**Personalized Study Plan** 📅\n\n**30-Day Coding Bootcamp**:\n\nWeek 1 — Foundations:\n- Day 1-3: Arrays & Strings\n- Day 4-5: Linked Lists\n- Day 6-7: Stacks & Queues\n\nWeek 2 — Trees & Graphs:\n- Day 8-10: Binary Trees & BST\n- Day 11-13: Graph BFS/DFS\n- Day 14: Heaps & Priority Queues\n\nWeek 3 — Algorithms:\n- Day 15-17: Sorting algorithms\n- Day 18-20: Dynamic Programming\n- Day 21: Greedy & Backtracking\n\nWeek 4 — Practice:\n- Day 22-28: Mixed Leetcode problems\n- Day 29-30: Mock interviews\n\nTell me your specific goal and I'll customize this plan!`;
  }

  // Quiz
  if (/\bquiz|test me|question|practice problem|coding challenge\b/.test(msg)) {
    const quizzes = [
      `**DSA Quiz** 🧠\n\nWhat is the time complexity of accessing an element in a HashMap?\n\nA) O(n)\nB) O(log n)\nC) O(1) average ✓\nD) O(n²)\n\n**Answer**: C) O(1) average — HashMap uses hashing to store and retrieve elements in constant time on average.\n\nWant another question? Tell me the topic!`,
      `**Java Quiz** ☕\n\nWhat is the output of: \`System.out.println(10 + 20 + "Hello")\`?\n\nA) "1020Hello"\nB) "30Hello" ✓\nC) 30Hello (no quotes)\nD) Compilation error\n\n**Answer**: B) "30Hello" — Java evaluates left to right, so 10+20=30 first, then 30+"Hello"="30Hello".\n\nWant more?`,
      `**Algorithms Quiz** 🔁\n\nWhich sorting algorithm is fastest for nearly-sorted data?\n\nA) Quick Sort\nB) Merge Sort\nC) Insertion Sort ✓\nD) Bubble Sort\n\n**Answer**: C) Insertion Sort — It's O(n) for nearly sorted arrays because it only makes a few swaps. Best case is O(n).`,
    ];
    return quizzes[Math.floor(Math.random() * quizzes.length)];
  }

  // Summarize
  if (/summarize|summary|tldr|explain simply|explain like/.test(msg)) {
    return `I'd be happy to summarize or simplify a concept for you! 📝\n\nJust paste or describe what you want me to explain, and I'll break it down into simple terms.\n\nI can help with:\n- 📚 Textbook chapters\n- 💻 Code snippets\n- 🧪 Scientific concepts\n- 📐 Math formulas\n- 🎬 Movie/anime plots\n\nWhat would you like simplified?`;
  }

  // Movies
  if (/\b(movie|film|watch|cinema)\b/.test(msg)) {
    return `**Top Movie Picks** 🎬\n\n**Action**: John Wick 4, RRR, Pushpa 2\n**Sci-Fi**: Dune 2, Interstellar, Inception\n**Thriller**: Parasite, Oldboy, Gone Girl\n**Animation**: Spider-Verse, Spirited Away\n**Indian**: Kalki 2898-AD, Leo, Vikram\n\nBrowse the full collection in the **Movies** section. What genre are you in the mood for?`;
  }

  // Games
  if (/\bgame|gaming|play|ps5|xbox|pc game\b/.test(msg)) {
    return `**Top Game Picks** 🎮\n\n**PC**: Baldur's Gate 3 ⭐ 9.8, Elden Ring ⭐ 9.5\n**PlayStation**: God of War Ragnarök ⭐ 9.3, Spider-Man 2 ⭐ 9.0\n**Xbox**: Halo Infinite, Forza Horizon 5\n**Mobile**: Genshin Impact, PUBG Mobile\n**Nintendo**: Zelda: Tears of the Kingdom ⭐ 9.6\n\nCheck out the **Games** section for the full library. What platform do you play on?`;
  }

  // Courses
  if (/\bcourse|learn|tutorial|certification|udemy|youtube\b/.test(msg)) {
    return `**Top Learning Paths on KingHub** 📚\n\n**Engineering Hub**:\n- Java Masterclass → DSA → System Design\n- Python → ML/AI → Deep Learning\n- Web Dev → React → Full Stack\n\n**School/College Hub**:\n- Maths → Physics → Chemistry\n- Aptitude → Reasoning → English\n\n**Career Prep**:\n- Interview Prep → Resume Building → Mock Tests\n\nHead to the **Learning Hub** to enroll. What's your goal?`;
  }

  return `I'm **KingHub AI**, your all-in-one assistant! 🤖\n\nI can help with:\n- 💻 **Coding** — Java, Python, C++, JavaScript, Web Dev\n- 🧩 **DSA** — Trees, Graphs, DP, Sorting\n- 🎓 **Academics** — Maths, Physics, Chemistry\n- 🏢 **Placement** — Interview prep, aptitude, company questions\n- 📅 **Study Plans** — Customized roadmaps\n- 🎬 **Entertainment** — Movies, anime & game picks\n- 🔍 **Summaries & Quizzes** — Instant explanations\n\nJust ask anything! I'm here to help. 💡`;
}

router.get("/chatbot/history", requireAuth, async (req, res): Promise<void> => {
  const messages = await db
    .select()
    .from(chatMessagesTable)
    .where(eq(chatMessagesTable.userId, req.user!.userId))
    .orderBy(chatMessagesTable.createdAt)
    .limit(100);
  res.json(messages.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() })));
});

router.post("/chatbot/message", requireAuth, async (req, res): Promise<void> => {
  const { message } = req.body;
  if (!message || typeof message !== "string") { res.status(400).json({ error: "Message is required" }); return; }
  const [userMsg] = await db.insert(chatMessagesTable).values({ userId: req.user!.userId, role: "user", content: message }).returning();
  const aiContent = generateAIResponse(message);
  const [aiMsg] = await db.insert(chatMessagesTable).values({ userId: req.user!.userId, role: "assistant", content: aiContent }).returning();
  res.json({
    message: { ...userMsg, createdAt: userMsg.createdAt.toISOString() },
    reply: { ...aiMsg, createdAt: aiMsg.createdAt.toISOString() },
  });
});

export default router;
