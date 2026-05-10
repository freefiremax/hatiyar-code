import { useState, useEffect, useCallback } from "react";
import { ExternalLink, ChevronUp } from "lucide-react";
import { useUpvoteTool } from "@workspace/api-client-react";

interface Tool {
  slug: string;
  name: string;
  description: string;
  url: string;
  faviconUrl?: string | null;
  category: string;
  pricing: "free" | "freemium" | "paid";
  isIndianFriendly: boolean;
  tags: string[];
  upvotes: number;
  isTrending: boolean;
}

const PRICING_CONFIG = {
  free: { label: "Free", color: "#22C55E" },
  freemium: { label: "Freemium", color: "#F59E0B" },
  paid: { label: "Paid", color: "#EF4444" },
};

const CATEGORY_COLORS: Record<string, string> = {
  "AI Writing": "#6366F1",
  "Image & Video": "#EC4899",
  "Code & Dev": "#3B82F6",
  "Productivity": "#8B5CF6",
  "Research": "#06B6D4",
  "Audio": "#F59E0B",
  "Design": "#10B981",
  "Indian Tools": "#FF4500",
};

function getDomain(url: string) {
  try { return new URL(url).hostname; } catch { return url; }
}

interface ToolCardProps {
  tool: Tool;
  index?: number;
  compact?: boolean;
}

export function ToolCard({ tool, index = 0, compact = false }: ToolCardProps) {
  const [upvotes, setUpvotes] = useState(tool.upvotes);
  const [hasVoted, setHasVoted] = useState(false);
  const [bouncing, setBouncing] = useState(false);
  const upvoteMutation = useUpvoteTool();

  useEffect(() => {
    const key = `voted__${tool.slug}`;
    setHasVoted(localStorage.getItem(key) === "1");
  }, [tool.slug]);

  const handleUpvote = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (hasVoted) return;
    setBouncing(true);
    setTimeout(() => setBouncing(false), 300);
    setHasVoted(true);
    setUpvotes((v) => v + 1);
    localStorage.setItem(`voted__${tool.slug}`, "1");
    upvoteMutation.mutate({ slug: tool.slug });
  }, [hasVoted, tool.slug, upvoteMutation]);

  const faviconSrc = tool.faviconUrl || `https://www.google.com/s2/favicons?domain=${getDomain(tool.url)}&sz=64`;
  const pricing = PRICING_CONFIG[tool.pricing] || PRICING_CONFIG.free;
  const catColor = CATEGORY_COLORS[tool.category] || "#888";
  const delay = `${Math.min(index * 50, 500)}ms`;

  return (
    <div
      className="animate-fade-in-up hover-card bg-[#111] border border-[#222] rounded-[4px] p-4 flex flex-col gap-3 cursor-default"
      style={{ animationDelay: delay, opacity: 0 }}
    >
      <div className="flex items-start gap-3">
        <img
          src={faviconSrc}
          alt={tool.name}
          className="w-10 h-10 rounded-[4px] shrink-0 object-cover bg-[#1a1a1a]"
          loading="lazy"
          onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/40x40/111/888?text=${tool.name[0]}`; }}
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-heading font-bold text-[#F5F5F5] text-sm leading-tight">{tool.name}</span>
            {tool.isIndianFriendly && <span className="text-xs" title="Available & affordable in India">🇮🇳</span>}
          </div>
          {!compact && (
            <p className="text-xs text-[#888] mt-0.5 line-clamp-2 leading-relaxed">{tool.description}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-[2px] border" style={{ color: catColor, borderColor: catColor + "40", background: catColor + "15" }}>
          {tool.category}
        </span>
        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-[2px] border" style={{ color: pricing.color, borderColor: pricing.color + "40", background: pricing.color + "15" }}>
          {pricing.label}
        </span>
      </div>

      <div className="flex items-center gap-2 mt-auto">
        <a
          href={tool.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs px-3 py-1.5 bg-[#FF4500] hover:bg-[#FF5500] text-white rounded-[4px] transition-colors font-medium"
        >
          <span>Visit</span>
          <ExternalLink className="w-3 h-3" />
        </a>
        <button
          onClick={handleUpvote}
          disabled={hasVoted}
          className={`flex items-center gap-1 text-xs px-2.5 py-1.5 border rounded-[4px] transition-all ${
            hasVoted
              ? "border-[#FF4500] text-[#FF4500] opacity-60"
              : "border-[#333] text-[#888] hover:border-[#FF4500] hover:text-[#FF4500]"
          } ${bouncing ? "animate-scale-bounce" : ""}`}
        >
          <ChevronUp className="w-3 h-3" />
          <span>{upvotes}</span>
        </button>
      </div>
    </div>
  );
}
