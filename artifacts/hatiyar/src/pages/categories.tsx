import { useLocation } from "wouter";
import { PenTool, Video, Code2, Zap, Search, Mic, Palette, Flag, ArrowRight } from "lucide-react";
import { useListCategories, getListCategoriesQueryKey } from "@workspace/api-client-react";

const ICON_MAP: Record<string, React.ReactNode> = {
  PenTool: <PenTool className="w-6 h-6" />,
  Video: <Video className="w-6 h-6" />,
  Code2: <Code2 className="w-6 h-6" />,
  Zap: <Zap className="w-6 h-6" />,
  Search: <Search className="w-6 h-6" />,
  Mic: <Mic className="w-6 h-6" />,
  Palette: <Palette className="w-6 h-6" />,
  Flag: <Flag className="w-6 h-6" />,
};

const CAT_COLORS: Record<string, string> = {
  "AI Writing": "#6366F1",
  "Image & Video": "#EC4899",
  "Code & Dev": "#3B82F6",
  "Productivity": "#8B5CF6",
  "Research": "#06B6D4",
  "Audio": "#F59E0B",
  "Design": "#10B981",
  "Indian Tools": "#FF4500",
};

export function CategoriesPage() {
  const [, setLocation] = useLocation();
  const { data: categories, isLoading } = useListCategories({
    query: { queryKey: getListCategoriesQueryKey() },
  });

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-14">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="font-heading font-bold text-3xl text-[#F5F5F5] mb-2 animate-fade-in-up" style={{ animationFillMode: "forwards" }}>
          Categories
        </h1>
        <p className="text-[#888] text-sm mb-10 animate-fade-in-up" style={{ animationDelay: "0.1s", animationFillMode: "forwards", opacity: 0 }}>
          Browse the arsenal by type.
        </p>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-32 bg-[#111] border border-[#222] rounded-[4px] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(categories || []).map((cat: any, i: number) => {
              const color = CAT_COLORS[cat.name] || "#888";
              const icon = ICON_MAP[cat.icon] || <Code2 className="w-6 h-6" />;
              return (
                <button
                  key={cat.slug}
                  onClick={() => setLocation(`/?category=${encodeURIComponent(cat.name)}`)}
                  className="animate-fade-in-up hover-card group bg-[#111] border border-[#222] rounded-[4px] p-5 text-left flex flex-col gap-3"
                  style={{ animationDelay: `${i * 50}ms`, animationFillMode: "forwards", opacity: 0 }}>
                  <div className="flex items-center justify-between">
                    <div style={{ color }}>{icon}</div>
                    <ArrowRight className="w-4 h-4 text-[#333] group-hover:text-[#FF4500] transition-colors" />
                  </div>
                  <div>
                    <p className="font-heading font-bold text-[#F5F5F5] text-sm mb-0.5">{cat.name}</p>
                    <p className="text-[10px] text-[#888] leading-relaxed">{cat.description}</p>
                  </div>
                  <div className="mt-auto">
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-[2px] border" style={{ color, borderColor: color + "40", background: color + "15" }}>
                      {cat.count} tools
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
