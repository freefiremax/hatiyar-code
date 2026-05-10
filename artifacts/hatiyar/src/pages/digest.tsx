import { useState } from "react";
import { useLocation } from "wouter";
import { Calendar } from "lucide-react";
import { useGetWeeklyDigest, useSubscribeNewsletter, getGetWeeklyDigestQueryKey } from "@workspace/api-client-react";
import { ToolCard } from "@/components/ToolCard";
import { useToast } from "@/hooks/use-toast";

export function DigestPage() {
  const [email, setEmail] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: digest, isLoading } = useGetWeeklyDigest({
    query: { queryKey: getGetWeeklyDigestQueryKey() },
  });
  const newsletterMutation = useSubscribeNewsletter();

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) return;
    newsletterMutation.mutate(
      { data: { email } },
      {
        onSuccess: () => {
          toast({ title: "Subscribed!", description: "5 tools every Monday, no spam." });
          setEmail("");
        },
        onError: () => toast({ title: "Failed", description: "Please try again.", variant: "destructive" }),
      }
    );
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-14">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="font-heading font-bold text-3xl text-[#F5F5F5] mb-2 animate-fade-in-up" style={{ animationFillMode: "forwards" }}>
          Weekly Digest
        </h1>
        <p className="text-[#888] text-sm mb-10 animate-fade-in-up" style={{ animationDelay: "0.1s", animationFillMode: "forwards", opacity: 0 }}>
          New tools added to the arsenal, organized by week.
        </p>

        {isLoading ? (
          <div className="space-y-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-[#111] border border-[#222] rounded-[4px] p-6">
                <div className="h-4 w-32 bg-[#1a1a1a] rounded animate-pulse mb-4" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[1, 2, 3].map((j) => (
                    <div key={j} className="h-28 bg-[#1a1a1a] rounded animate-pulse" />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : !digest || digest.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-[#444] font-mono text-sm">No digest available yet.</p>
          </div>
        ) : (
          <div className="space-y-10">
            {digest.map((week: any, wi: number) => (
              <div key={wi} className="animate-fade-in-up" style={{ animationDelay: `${wi * 100}ms`, animationFillMode: "forwards", opacity: 0 }}>
                <div className="flex items-center gap-2 mb-4">
                  <Calendar className="w-4 h-4 text-[#FF4500]" />
                  <h2 className="font-heading font-bold text-[#F5F5F5] text-base">{week.weekLabel}</h2>
                  <span className="font-mono text-[10px] text-[#444]">
                    {new Date(week.startDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" })} – {new Date(week.endDate).toLocaleDateString("en-IN", { month: "short", day: "numeric" })}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {week.tools.map((tool: any, i: number) => (
                    <div key={tool.slug} className="cursor-pointer" onClick={() => setLocation(`/tool/${tool.slug}`)}>
                      <ToolCard tool={tool} index={i} />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-14 border border-[#222] rounded-[4px] p-8 text-center bg-[#111]">
          <p className="font-heading font-bold text-lg text-[#F5F5F5] mb-1">Get 5 new tools every Monday.</p>
          <p className="text-sm text-[#888] mb-6">No spam. Straight to your inbox.</p>
          <form onSubmit={handleSubscribe} className="flex gap-2 max-w-sm mx-auto">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com"
              className="flex-1 bg-[#0A0A0A] border border-[#222] focus:border-[#FF4500] rounded-[4px] px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#444] outline-none transition-colors" />
            <button type="submit" disabled={newsletterMutation.isPending}
              className="px-4 py-2.5 bg-[#FF4500] hover:bg-[#FF5500] text-white text-sm font-medium rounded-[4px] transition-colors disabled:opacity-50 shrink-0">
              Subscribe
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
