import { Router } from "express";
import { getDb } from "../lib/firebase";
import { groqChat } from "../lib/groq";
import { SEED_TOOLS, CATEGORIES } from "../lib/seed-data";
import type { Timestamp } from "firebase-admin/firestore";

const router = Router();

function toolFromDoc(doc: FirebaseFirestore.DocumentData & { id: string }) {
  const data = doc.data();
  const createdAt = data.createdAt instanceof Object && "toDate" in data.createdAt
    ? (data.createdAt as Timestamp).toDate().toISOString()
    : String(data.createdAt ?? "");
  return {
    slug: doc.id,
    name: data.name ?? "",
    description: data.description ?? "",
    fullDescription: data.fullDescription ?? null,
    url: data.url ?? "",
    faviconUrl: data.faviconUrl ?? null,
    category: data.category ?? "",
    pricing: data.pricing ?? "free",
    isIndianFriendly: data.isIndianFriendly ?? false,
    tags: data.tags ?? [],
    upvotes: data.upvotes ?? 0,
    isTrending: data.isTrending ?? false,
    createdAt,
    status: data.status ?? "approved",
  };
}

function toolFromSeed(t: (typeof SEED_TOOLS)[0]) {
  return {
    ...t,
    fullDescription: t.fullDescription ?? null,
    faviconUrl: t.faviconUrl ?? null,
    createdAt: t.createdAt.toISOString(),
  };
}

async function getAllApprovedTools() {
  const db = getDb();
  if (!db) return SEED_TOOLS.map(toolFromSeed);
  const snap = await db.collection("tools").where("status", "==", "approved").get();
  return snap.docs.map((doc) => toolFromDoc({ ...doc, data: () => doc.data(), id: doc.id }));
}

router.get("/tools", async (req, res): Promise<void> => {
  try {
    const { category, pricing, indianFriendly, limit = "24", offset = "0" } = req.query as Record<string, string>;
    let tools = await getAllApprovedTools();

    if (category && category !== "all" && category !== "Indian Tools") {
      tools = tools.filter((t) => t.category === category);
    }
    if (category === "Indian Tools") {
      tools = tools.filter((t) => t.isIndianFriendly);
    }
    if (pricing) tools = tools.filter((t) => t.pricing === pricing);
    if (indianFriendly === "true") tools = tools.filter((t) => t.isIndianFriendly);

    const total = tools.length;
    const limitN = parseInt(limit, 10);
    const offsetN = parseInt(offset, 10);
    const paginated = tools.slice(offsetN, offsetN + limitN);

    res.json({ tools: paginated, total });
  } catch (err) {
    req.log.error({ err }, "listTools error");
    res.status(500).json({ error: "Failed to list tools" });
  }
});

router.get("/tools/trending", async (req, res): Promise<void> => {
  try {
    const db = getDb();
    if (!db) {
      res.json(SEED_TOOLS.filter((t) => t.isTrending).map(toolFromSeed));
      return;
    }
    const snap = await db.collection("tools")
      .where("status", "==", "approved")
      .where("isTrending", "==", true)
      .limit(8)
      .get();
    res.json(snap.docs.map((doc) => toolFromDoc({ ...doc, data: () => doc.data(), id: doc.id })));
  } catch (err) {
    req.log.error({ err }, "listTrendingTools error");
    res.status(500).json({ error: "Failed to list trending tools" });
  }
});

router.get("/tools/stats", async (req, res): Promise<void> => {
  try {
    const tools = await getAllApprovedTools();
    const byCategory: Record<string, number> = {};
    const byPricing: Record<string, number> = {};
    let indianFriendlyCount = 0;
    for (const t of tools) {
      byCategory[t.category] = (byCategory[t.category] ?? 0) + 1;
      byPricing[t.pricing] = (byPricing[t.pricing] ?? 0) + 1;
      if (t.isIndianFriendly) indianFriendlyCount++;
    }
    res.json({ totalTools: tools.length, byCategory, byPricing, indianFriendlyCount });
  } catch (err) {
    req.log.error({ err }, "getToolStats error");
    res.status(500).json({ error: "Failed to get stats" });
  }
});

router.get("/tools/:slug/related", async (req, res): Promise<void> => {
  try {
    const { slug } = req.params;
    const db = getDb();
    let tool: { category?: string } | undefined;
    if (!db) {
      tool = SEED_TOOLS.find((t) => t.slug === slug);
    } else {
      const doc = await db.collection("tools").doc(slug).get();
      if (doc.exists) tool = doc.data();
    }
    if (!tool) { res.json([]); return; }
    const all = await getAllApprovedTools();
    const related = all.filter((t) => t.category === tool!.category && t.slug !== slug).slice(0, 4);
    res.json(related);
  } catch (err) {
    req.log.error({ err }, "getRelatedTools error");
    res.status(500).json({ error: "Failed to get related tools" });
  }
});

router.get("/tools/:slug", async (req, res): Promise<void> => {
  try {
    const { slug } = req.params;
    const db = getDb();
    if (!db) {
      const t = SEED_TOOLS.find((t) => t.slug === slug);
      if (!t) { res.status(404).json({ error: "Not found" }); return; }
      res.json(toolFromSeed(t));
      return;
    }
    const doc = await db.collection("tools").doc(slug).get();
    if (!doc.exists) { res.status(404).json({ error: "Not found" }); return; }
    res.json(toolFromDoc({ ...doc, data: () => doc.data()!, id: doc.id }));
  } catch (err) {
    req.log.error({ err }, "getTool error");
    res.status(500).json({ error: "Failed to get tool" });
  }
});

router.post("/tools/:slug/upvote", async (req, res): Promise<void> => {
  try {
    const { slug } = req.params;
    const db = getDb();
    if (!db) {
      const t = SEED_TOOLS.find((t) => t.slug === slug);
      if (!t) { res.status(404).json({ error: "Not found" }); return; }
      t.upvotes += 1;
      res.json({ upvotes: t.upvotes });
      return;
    }
    const ref = db.collection("tools").doc(slug);
    const { FieldValue } = await import("firebase-admin/firestore");
    await ref.update({ upvotes: FieldValue.increment(1) });
    const doc = await ref.get();
    res.json({ upvotes: doc.data()?.upvotes ?? 0 });
  } catch (err) {
    req.log.error({ err }, "upvoteTool error");
    res.status(500).json({ error: "Failed to upvote" });
  }
});

router.get("/categories", async (req, res): Promise<void> => {
  try {
    const tools = await getAllApprovedTools();
    const countByCategory: Record<string, number> = {};
    for (const t of tools) {
      countByCategory[t.category] = (countByCategory[t.category] ?? 0) + 1;
    }
    const indianFriendlyCount = tools.filter((t) => t.isIndianFriendly).length;
    const categories = CATEGORIES.map((c) => ({
      name: c.name,
      slug: c.slug,
      count: c.name === "Indian Tools" ? indianFriendlyCount : (countByCategory[c.name] ?? 0),
      description: c.description,
      icon: c.icon,
    }));
    res.json(categories);
  } catch (err) {
    req.log.error({ err }, "listCategories error");
    res.status(500).json({ error: "Failed to list categories" });
  }
});

router.post("/newsletter", async (req, res): Promise<void> => {
  try {
    const { email } = req.body as { email?: string };
    if (!email || !email.includes("@")) {
      res.status(400).json({ success: false, message: "Invalid email" });
      return;
    }
    const db = getDb();
    if (db) {
      await db.collection("newsletter").add({ email, subscribedAt: new Date() });
    }
    res.json({ success: true, message: "Subscribed successfully!" });
  } catch (err) {
    req.log.error({ err }, "subscribeNewsletter error");
    res.status(500).json({ success: false, message: "Subscription failed" });
  }
});

router.post("/submit", async (req, res): Promise<void> => {
  try {
    const body = req.body as {
      name?: string; url?: string; description?: string; fullDescription?: string;
      category?: string; pricing?: string; isIndianFriendly?: boolean; tags?: string[]; submittedBy?: string;
    };
    if (!body.name || !body.url || !body.description) {
      res.status(400).json({ success: false, message: "Missing required fields" });
      return;
    }
    const slug = body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const faviconUrl = `https://www.google.com/s2/favicons?domain=${new URL(body.url).hostname}&sz=64`;
    const submission = {
      slug,
      name: body.name,
      url: body.url,
      description: body.description,
      fullDescription: body.fullDescription ?? "",
      faviconUrl,
      category: body.category ?? "Code & Dev",
      pricing: body.pricing ?? "free",
      isIndianFriendly: body.isIndianFriendly ?? false,
      tags: body.tags ?? [],
      submittedBy: body.submittedBy ?? "",
      submittedAt: new Date(),
      status: "pending",
    };
    const db = getDb();
    if (db) {
      await db.collection("submissions").add(submission);
    }
    res.status(201).json({ success: true, message: "Submitted. We'll review it within 48 hours." });
  } catch (err) {
    req.log.error({ err }, "submitTool error");
    res.status(500).json({ success: false, message: "Submission failed" });
  }
});

router.get("/digest", async (req, res): Promise<void> => {
  try {
    const tools = await getAllApprovedTools();
    const sorted = [...tools].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const weeks: Array<{ weekLabel: string; startDate: string; endDate: string; tools: typeof sorted }> = [];
    const now = new Date();

    for (let i = 0; i < 4; i++) {
      const endDate = new Date(now);
      endDate.setDate(endDate.getDate() - i * 7);
      const startDate = new Date(endDate);
      startDate.setDate(startDate.getDate() - 6);

      const weekTools = sorted.filter((t) => {
        const d = new Date(t.createdAt);
        return d >= startDate && d <= endDate;
      }).slice(0, 5);

      if (weekTools.length > 0) {
        weeks.push({
          weekLabel: `Week of ${startDate.toLocaleDateString("en-IN", { month: "short", day: "numeric" })}`,
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString(),
          tools: weekTools,
        });
      }
    }

    if (weeks.length === 0) {
      const weekTools = sorted.slice(0, 5);
      weeks.push({
        weekLabel: "Recent additions",
        startDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        endDate: new Date().toISOString(),
        tools: weekTools,
      });
    }

    res.json(weeks);
  } catch (err) {
    req.log.error({ err }, "getWeeklyDigest error");
    res.status(500).json({ error: "Failed to get digest" });
  }
});

router.post("/search", async (req, res): Promise<void> => {
  try {
    const { query } = req.body as { query?: string };
    if (!query?.trim()) { res.json({ tools: [], message: null }); return; }

    const tools = await getAllApprovedTools();
    const toolsJson = JSON.stringify(tools.map((t) => ({ slug: t.slug, name: t.name, description: t.description, category: t.category, pricing: t.pricing, isIndianFriendly: t.isIndianFriendly })));

    const prompt = `You are a tool recommendation engine. Given this search query: '${query}', rank and return the top 5 most relevant tools from this list: ${toolsJson}. Return ONLY a JSON array of tool slugs in order of relevance, like: ["slug1","slug2"]. No other text.`;

    let slugs: string[] = [];
    try {
      const response = await groqChat([{ role: "user", content: prompt }], 200);
      const match = response.match(/\[.*?\]/s);
      if (match) slugs = JSON.parse(match[0]);
    } catch {
      const q = query.toLowerCase();
      slugs = tools
        .filter((t) => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q) || t.tags.some((tag: string) => tag.includes(q)))
        .slice(0, 5)
        .map((t) => t.slug);
    }

    const results = slugs
      .map((slug) => tools.find((t) => t.slug === slug))
      .filter(Boolean) as typeof tools;

    let message: string | null = null;
    if (results.length === 0) {
      message = "No exact match — here's what's close";
      const fallback = tools.slice(0, 3);
      res.json({ tools: fallback, message });
      return;
    }

    res.json({ tools: results, message });
  } catch (err) {
    req.log.error({ err }, "searchTools error");
    res.status(500).json({ error: "Search failed" });
  }
});

router.post("/chat", async (req, res): Promise<void> => {
  try {
    const { messages } = req.body as { messages?: Array<{ role: string; content: string }> };
    if (!messages?.length) { res.status(400).json({ error: "No messages" }); return; }

    const tools = await getAllApprovedTools();
    const toolsJson = JSON.stringify(tools.map((t) => ({ name: t.name, slug: t.slug, description: t.description, category: t.category, pricing: t.pricing, isIndianFriendly: t.isIndianFriendly, url: t.url })));

    const systemPrompt = `You are hatiyar bot, an AI assistant that helps Indian students and developers find the right AI tool for their needs. Be sharp, helpful, and concise. Don't be cringe. Here is the full tools database: ${toolsJson}. Only recommend tools from this list. Always mention if a tool is free or Indian-friendly. Keep responses under 150 words.`;

    const chatMessages: Array<{ role: "system" | "user" | "assistant"; content: string }> = [
      { role: "system", content: systemPrompt },
      ...messages.map((m) => ({
        role: (m.role === "user" ? "user" : "assistant") as "user" | "assistant",
        content: m.content,
      })),
    ];

    const reply = await groqChat(chatMessages, 300);
    res.json({ reply });
  } catch (err) {
    req.log.error({ err }, "chatWithBot error");
    res.status(500).json({ error: "Chat failed" });
  }
});

router.get("/ai-summary/:slug", async (req, res): Promise<void> => {
  try {
    const { slug } = req.params;
    const tools = await getAllApprovedTools();
    const tool = tools.find((t) => t.slug === slug);
    if (!tool) { res.status(404).json({ error: "Tool not found" }); return; }

    const prompt = `Write a concise 3-sentence "why use this" summary for the AI tool called "${tool.name}". Description: "${tool.description}". Focus on: what it does best, who should use it, and one concrete use case. Be direct and specific. No fluff.`;

    const summary = await groqChat([{ role: "user", content: prompt }], 200);
    res.json({ summary: summary || `${tool.name} is a powerful ${tool.category.toLowerCase()} tool. It helps you ${tool.description.toLowerCase()} Perfect for developers, students, and creators looking to leverage AI.` });
  } catch (err) {
    req.log.error({ err }, "getToolAiSummary error");
    res.status(500).json({ error: "AI summary failed" });
  }
});

export default router;
