import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Search, ArrowRight, TrendingUp } from "lucide-react";
import {
  useListTools,
  useListTrendingTools,
  useGetToolStats,
  useSubscribeNewsletter,
  getListToolsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ToolCard } from "@/components/ToolCard";
import { useToast } from "@/hooks/use-toast";

const CATEGORIES = ["All", "AI Writing", "Image & Video", "Code & Dev", "Productivity", "Research", "Audio", "Design", "Indian Tools"];

function AnimatedCounter({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!value) return;
    let start = 0;
    const step = Math.ceil(value / 40);
    const timer = setInterval(() => {
      start = Math.min(start + step, value);
      setDisplay(start);
      if (start >= value) clearInterval(timer);
    }, 30);
    return () => clearInterval(timer);
  }, [value]);
  return <>{display.toLocaleString()}</>;
}

export function HomePage() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [offset, setOffset] = useState(0);
  const [allTools, setAllTools] = useState<any[]>([]);
  const [email, setEmail] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const categoryParam = activeCategory === "All" ? undefined : activeCategory;
  const indianFriendly = activeCategory === "Indian Tools" ? true : undefined;

  const { data: statsData } = useGetToolStats();
  const { data: trendingData } = useListTrendingTools();
  const { data: toolsData, isLoading } = useListTools(
    { category: categoryParam, limit: 24, offset },
    { query: { queryKey: getListToolsQueryKey({ category: categoryParam, limit: 24, offset }) } }
  );
  const newsletterMutation = useSubscribeNewsletter();

  useEffect(() => {
    setOffset(0);
    setAllTools([]);
  }, [activeCategory]);

  useEffect(() => {
    if (toolsData?.tools) {
      if (offset === 0) {
        setAllTools(toolsData.tools);
      } else {
        setAllTools((prev) => {
          const slugs = new Set(prev.map((t: any) => t.slug));
          const newTools = toolsData.tools.filter((t: any) => !slugs.has(t.slug));
          return [...prev, ...newTools];
        });
      }
    }
  }, [toolsData, offset]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) setLocation(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleLoadMore = () => setOffset((prev) => prev + 24);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    newsletterMutation.mutate(
      { data: { email } },
      {
        onSuccess: () => {
          toast({ title: "Subscribed!", description: "You'll get 5 new tools every Monday." });
          setEmail("");
        },
        onError: () => toast({ title: "Failed", description: "Please try again.", variant: "destructive" }),
      }
    );
  };

  const hasMore = toolsData ? allTools.length < toolsData.total : false;
  const totalTools = statsData?.totalTools ?? 0;

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-14">
      <section className="relative max-w-5xl mx-auto px-4 sm:px-6 pt-20 pb-12 text-center">
        <div className="inline-flex items-center gap-2 bg-[#111] border border-[#222] rounded-full px-3 py-1 mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-[#FF4500] animate-pulse" />
          <span className="font-mono text-[11px] text-[#888]">
            {totalTools > 0 ? <><AnimatedCounter value={totalTools} /> tools and counting</> : "Loading arsenal..."}
          </span>
        </div>

        <h1 className="font-heading font-bold text-[#F5F5F5] text-5xl sm:text-6xl lg:text-7xl animate-fade-in-up hero-shadow mb-4 tracking-tight"
          style={{ animationFillMode: "forwards" }}>
          The Arsenal.
        </h1>
        <p className="text-[#888] text-base sm:text-lg max-w-xl mx-auto animate-fade-in-up mb-10"
          style={{ animationDelay: "0.1s", animationFillMode: "forwards", opacity: 0 }}>
          Every AI tool worth using. Curated for builders, students, and hustlers.
        </p>

        <form onSubmit={handleSearch}
          className="animate-fade-in-up max-w-2xl mx-auto relative"
          style={{ animationDelay: "0.2s", animationFillMode: "forwards", opacity: 0 }}>
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#444] group-focus-within:text-[#FF4500] transition-colors" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="What do you want to build today?"
              className="w-full bg-[#111] border border-[#222] focus:border-[#FF4500] rounded-[4px] pl-11 pr-12 py-4 text-[#F5F5F5] placeholder-[#444] outline-none text-sm transition-all"
              style={{ boxShadow: "0 0 0 0 rgba(255,69,0,0)" }}
              onFocus={(e) => { e.target.style.boxShadow = "0 0 0 2px rgba(255,69,0,0.2)"; }}
              onBlur={(e) => { e.target.style.boxShadow = "0 0 0 0 rgba(255,69,0,0)"; }}
            />
            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 bg-[#FF4500] hover:bg-[#FF5500] text-white rounded-[4px] transition-colors">
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>

        <div
          className="animate-fade-in-up flex items-center gap-2 mt-5 overflow-x-auto pb-1 justify-start sm:justify-center"
          style={{ animationDelay: "0.3s", animationFillMode: "forwards", opacity: 0, scrollbarWidth: "none" }}>
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`shrink-0 font-mono text-[11px] px-3 py-1.5 rounded-full border transition-all ${
                activeCategory === cat
                  ? "bg-[#FF4500] border-[#FF4500] text-white"
                  : "border-[#222] text-[#888] hover:border-[#FF4500] hover:text-[#FF4500]"
              }`}>
              {cat}
            </button>
          ))}
        </div>
      </section>

      {trendingData && trendingData.length > 0 && activeCategory === "All" && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 mb-12">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-[#FF4500]" />
            <span className="font-mono text-xs text-[#888] uppercase tracking-widest">trending this week</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-3" style={{ scrollbarWidth: "none" }}>
            {trendingData.map((tool: any, i: number) => (
              <div key={tool.slug} className="w-56 shrink-0">
                <ToolCard tool={tool} index={i} compact />
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-4 flex items-center justify-between">
        <span className="font-mono text-xs text-[#888] uppercase tracking-widest">
          {activeCategory === "All" ? "All Tools" : activeCategory}
          {toolsData ? ` (${toolsData.total})` : ""}
        </span>
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 mb-12">
        {isLoading && offset === 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-40 bg-[#111] border border-[#222] rounded-[4px] animate-pulse" />
            ))}
          </div>
        ) : allTools.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[#444] font-mono text-sm">No tools found in this category yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {allTools.map((tool: any, i) => (
              <div key={tool.slug} className="cursor-pointer" onClick={() => setLocation(`/tool/${tool.slug}`)}>
                <ToolCard tool={tool} index={i} />
              </div>
            ))}
          </div>
        )}

        {hasMore && (
          <div className="flex justify-center mt-8">
            <button onClick={handleLoadMore} disabled={isLoading}
              className="font-mono text-xs px-6 py-3 border border-[#333] text-[#888] hover:border-[#FF4500] hover:text-[#FF4500] rounded-[4px] transition-all disabled:opacity-40">
              {isLoading ? "Loading..." : "Load More"}
            </button>
          </div>
        )}
      </section>

      <section className="border-t border-[#222] py-14">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
          <p className="font-heading font-bold text-lg text-[#F5F5F5] mb-2">Get 5 new AI tools every Monday.</p>
          <p className="text-sm text-[#888] mb-6">No spam. Just the best tools, every week.</p>
          <form onSubmit={handleSubscribe} className="flex gap-2 max-w-sm mx-auto">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="flex-1 bg-[#111] border border-[#222] focus:border-[#FF4500] rounded-[4px] px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#444] outline-none transition-colors"
            />
            <button type="submit" disabled={newsletterMutation.isPending}
              className="px-4 py-2.5 bg-[#FF4500] hover:bg-[#FF5500] text-white text-sm font-medium rounded-[4px] transition-colors disabled:opacity-50 shrink-0">
              Subscribe
            </button>
          </form>
        </div>
      </section>

      <footer className="border-t border-[#222] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-heading font-bold text-[#F5F5F5] text-sm">⚔ hatiyar</p>
            <p className="text-[#444] text-xs mt-0.5">Built for Indian builders.</p>
          </div>
          <div className="flex items-center gap-4">
            <a href="/submit" className="text-xs text-[#888] hover:text-[#F5F5F5] transition-colors">Submit Tool</a>
            <a href="#newsletter" className="text-xs text-[#888] hover:text-[#F5F5F5] transition-colors">Newsletter</a>
            <a href="https://github.com" className="text-xs text-[#888] hover:text-[#F5F5F5] transition-colors">GitHub</a>
          </div>
          <p className="text-[10px] text-[#444] font-mono">Open to submissions. Community-curated.</p>
        </div>
      </footer>
    </div>
  );
}
