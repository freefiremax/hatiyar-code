import { useParams, useLocation } from "wouter";
import { ArrowLeft, ExternalLink, ChevronUp, Sparkles } from "lucide-react";
import { Link } from "wouter";
import {
  useGetTool,
  useGetRelatedTools,
  useGetToolAiSummary,
  useUpvoteTool,
  getGetToolQueryKey,
  getGetRelatedToolsQueryKey,
  getGetToolAiSummaryQueryKey,
} from "@workspace/api-client-react";
import { useState, useEffect } from "react";
import { ToolCard } from "@/components/ToolCard";

function getDomain(url: string) {
  try { return new URL(url).hostname; } catch { return url; }
}

const PRICING_CONFIG = {
  free: { label: "Free", color: "#22C55E" },
  freemium: { label: "Freemium", color: "#F59E0B" },
  paid: { label: "Paid", color: "#EF4444" },
};

export function ToolDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug || "";
  const [, setLocation] = useLocation();
  const [hasVoted, setHasVoted] = useState(false);
  const [upvotes, setUpvotes] = useState(0);
  const [bouncing, setBouncing] = useState(false);
  const upvoteMutation = useUpvoteTool();

  const { data: tool, isLoading } = useGetTool(slug, {
    query: { enabled: !!slug, queryKey: getGetToolQueryKey(slug) },
  });
  const { data: related } = useGetRelatedTools(slug, {
    query: { enabled: !!slug, queryKey: getGetRelatedToolsQueryKey(slug) },
  });
  const { data: aiSummary, isLoading: summaryLoading } = useGetToolAiSummary(slug, {
    query: { enabled: !!slug, queryKey: getGetToolAiSummaryQueryKey(slug) },
  });

  useEffect(() => {
    if (tool) {
      setUpvotes(tool.upvotes);
      setHasVoted(localStorage.getItem(`voted__${slug}`) === "1");
    }
  }, [tool, slug]);

  const handleUpvote = () => {
    if (hasVoted) return;
    setBouncing(true);
    setTimeout(() => setBouncing(false), 300);
    setHasVoted(true);
    setUpvotes((v) => v + 1);
    localStorage.setItem(`voted__${slug}`, "1");
    upvoteMutation.mutate({ slug });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-14 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#FF4500] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-[#888] font-mono text-xs">Loading tool...</p>
        </div>
      </div>
    );
  }

  if (!tool) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-14 flex items-center justify-center">
        <div className="text-center">
          <p className="text-[#888] font-mono text-sm">Tool not found.</p>
          <Link href="/" className="mt-4 inline-block text-[#FF4500] text-sm hover:underline">Back to Arsenal</Link>
        </div>
      </div>
    );
  }

  const pricing = PRICING_CONFIG[tool.pricing as keyof typeof PRICING_CONFIG] || PRICING_CONFIG.free;
  const faviconSrc = tool.faviconUrl || `https://www.google.com/s2/favicons?domain=${getDomain(tool.url)}&sz=64`;
  const createdDate = new Date(tool.createdAt).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" });

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs text-[#888] hover:text-[#F5F5F5] transition-colors mb-8 group">
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          Back to Arsenal
        </Link>

        <div className="animate-fade-in-up" style={{ animationFillMode: "forwards" }}>
          <div className="flex items-start gap-5 mb-6">
            <img src={faviconSrc} alt={tool.name}
              className="w-16 h-16 rounded-[4px] object-cover bg-[#111] border border-[#222] shrink-0"
              onError={(e) => { (e.target as HTMLImageElement).src = `https://placehold.co/64x64/111/888?text=${tool.name[0]}`; }}
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <h1 className="font-heading font-bold text-2xl text-[#F5F5F5]">{tool.name}</h1>
                {tool.isIndianFriendly && (
                  <span className="text-sm" title="Available & Indian-friendly">🇮🇳</span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-[2px] border border-[#333] text-[#888]">
                  {tool.category}
                </span>
                <span className="font-mono text-[11px] px-2 py-0.5 rounded-[2px] border" style={{ color: pricing.color, borderColor: pricing.color + "40", background: pricing.color + "15" }}>
                  {pricing.label}
                </span>
                {tool.tags.map((tag: string) => (
                  <span key={tag} className="font-mono text-[10px] px-1.5 py-0.5 rounded-[2px] bg-[#111] border border-[#222] text-[#888]">{tag}</span>
                ))}
              </div>
            </div>
          </div>

          <p className="text-[#888] text-sm leading-relaxed mb-3">{tool.description}</p>
          {tool.fullDescription && (
            <p className="text-[#666] text-sm leading-relaxed mb-6">{tool.fullDescription}</p>
          )}

          {tool.isIndianFriendly && (
            <div className="flex items-center gap-2 bg-[#111] border border-[#222] rounded-[4px] px-4 py-3 mb-6">
              <span className="text-lg">🇮🇳</span>
              <div>
                <p className="text-xs font-medium text-[#F5F5F5]">Indian-friendly tool</p>
                <p className="text-[10px] text-[#888]">Available in India with reasonable pricing, free tier, or built by Indian team.</p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-3 mb-8">
            <a href={tool.url} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-2 px-6 py-3 bg-[#FF4500] hover:bg-[#FF5500] text-white font-medium rounded-[4px] transition-colors"
              style={{ boxShadow: "0 0 20px rgba(255,69,0,0.2)" }}>
              Visit Tool
              <ExternalLink className="w-4 h-4" />
            </a>
            <button onClick={handleUpvote} disabled={hasVoted}
              className={`flex items-center gap-2 px-5 py-3 border rounded-[4px] transition-all text-sm font-medium ${
                hasVoted ? "border-[#FF4500] text-[#FF4500] opacity-60" : "border-[#333] text-[#888] hover:border-[#FF4500] hover:text-[#FF4500]"
              } ${bouncing ? "animate-scale-bounce" : ""}`}>
              <ChevronUp className="w-4 h-4" />
              {upvotes} upvotes
            </button>
          </div>

          <div className="bg-[#111] border border-[#222] rounded-[4px] p-5 mb-8">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-[#FF4500]" />
              <span className="font-mono text-xs text-[#888] uppercase tracking-widest">AI Summary</span>
              <span className="font-mono text-[9px] px-1.5 py-0.5 bg-[#FF4500]/15 border border-[#FF4500]/30 text-[#FF4500] rounded-full">AI</span>
            </div>
            {summaryLoading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => <div key={i} className="h-3 bg-[#1a1a1a] rounded animate-pulse" style={{ width: i === 3 ? "60%" : "100%" }} />)}
              </div>
            ) : (
              <p className="text-sm text-[#888] leading-relaxed">{aiSummary?.summary}</p>
            )}
          </div>

          <p className="text-[10px] text-[#444] font-mono mb-10">Added on {createdDate}</p>
        </div>

        {related && related.length > 0 && (
          <div>
            <h2 className="font-heading font-bold text-[#F5F5F5] text-lg mb-4">Related Tools</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {related.map((t: any, i: number) => (
                <div key={t.slug} className="cursor-pointer" onClick={() => setLocation(`/tool/${t.slug}`)}>
                  <ToolCard tool={t} index={i} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
