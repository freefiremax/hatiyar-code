import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { Search as SearchIcon, Sparkles } from "lucide-react";
import { useSearchTools } from "@workspace/api-client-react";
import { ToolCard } from "@/components/ToolCard";

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

export function SearchPage() {
  const [location] = useLocation();
  const initialQuery = new URLSearchParams(location.split("?")[1] || "").get("q") || "";
  const [query, setQuery] = useState(initialQuery);
  const [problemQuery, setProblemQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const debouncedQuery = useDebounce(query, 400);
  const debouncedProblem = useDebounce(problemQuery, 600);
  const searchMutation = useSearchTools();

  const runSearch = useCallback((q: string) => {
    if (!q.trim()) { setResults([]); setMessage(null); setHasSearched(false); return; }
    setHasSearched(true);
    searchMutation.mutate(
      { data: { query: q } },
      {
        onSuccess: (data: { tools: any[]; message?: string | null }) => {
          setResults(data.tools);
          setMessage(data.message ?? null);
        },
      }
    );
  }, [searchMutation]);

  useEffect(() => { runSearch(debouncedQuery); }, [debouncedQuery]);
  useEffect(() => { if (debouncedProblem) runSearch(debouncedProblem); }, [debouncedProblem]);

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="font-heading font-bold text-3xl text-[#F5F5F5] mb-2 animate-fade-in-up" style={{ animationFillMode: "forwards" }}>
          AI-Powered Search
        </h1>
        <p className="text-[#888] text-sm mb-8 animate-fade-in-up" style={{ animationDelay: "0.1s", animationFillMode: "forwards", opacity: 0 }}>
          Describe what you want to build. Our AI finds the right tools.
        </p>

        <div className="space-y-3 mb-10">
          <div className="relative group">
            <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#444] group-focus-within:text-[#FF4500] transition-colors" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tools, e.g. 'AI image generator'"
              className="w-full bg-[#111] border border-[#222] focus:border-[#FF4500] rounded-[4px] pl-11 pr-4 py-4 text-[#F5F5F5] placeholder-[#444] outline-none text-sm transition-colors"
            />
          </div>

          <div className="relative group">
            <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#444] group-focus-within:text-[#FF4500] transition-colors" />
            <input
              value={problemQuery}
              onChange={(e) => setProblemQuery(e.target.value)}
              placeholder="Describe your problem, e.g. 'I need to edit videos for Instagram'"
              className="w-full bg-[#111] border border-[#222] focus:border-[#FF4500] rounded-[4px] pl-11 pr-4 py-3.5 text-[#F5F5F5] placeholder-[#444] outline-none text-sm transition-colors"
            />
          </div>
        </div>

        {searchMutation.isPending && (
          <div className="flex items-center gap-3 py-10 justify-center">
            <div className="w-5 h-5 border-2 border-[#FF4500] border-t-transparent rounded-full animate-spin" />
            <p className="text-[#888] font-mono text-xs">AI is thinking...</p>
          </div>
        )}

        {!searchMutation.isPending && hasSearched && (
          <>
            {message && (
              <div className="mb-4 flex items-center gap-2 px-3 py-2 bg-[#111] border border-[#333] rounded-[4px]">
                <Sparkles className="w-3.5 h-3.5 text-[#FF4500] shrink-0" />
                <p className="text-xs text-[#888] font-mono">{message}</p>
              </div>
            )}

            {results.length === 0 ? (
              <div className="text-center py-16">
                <p className="text-[#444] font-mono text-sm mb-2">No tools found.</p>
                <p className="text-[#333] text-xs">Try a different search or describe your problem above.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {results.map((tool: any, i: number) => (
                  <a key={tool.slug} href={`/tool/${tool.slug}`}>
                    <ToolCard tool={tool} index={i} />
                  </a>
                ))}
              </div>
            )}
          </>
        )}

        {!hasSearched && !searchMutation.isPending && (
          <div className="text-center py-16">
            <p className="text-[#333] font-mono text-sm">Start typing to search the arsenal...</p>
          </div>
        )}
      </div>
    </div>
  );
}
