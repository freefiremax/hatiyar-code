import { useState } from "react";
import { Sword, LogIn, CheckCircle, Info } from "lucide-react";
import { useSubmitTool } from "@workspace/api-client-react";
import { signInWithGoogle, signOutUser } from "@/lib/firebase";
import { useToast } from "@/hooks/use-toast";

const CATEGORIES = ["AI Writing", "Image & Video", "Code & Dev", "Productivity", "Research", "Audio", "Design"];

export function SubmitPage() {
  const [user, setUser] = useState<{ email: string; displayName?: string | null } | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: "", url: "", description: "", fullDescription: "",
    category: "Code & Dev", pricing: "free" as "free" | "freemium" | "paid",
    isIndianFriendly: false, tags: "",
  });
  const { toast } = useToast();
  const submitMutation = useSubmitTool();

  const handleGoogleSignIn = async () => {
    const result = await signInWithGoogle();
    if (result) {
      setUser({ email: result.email || "", displayName: result.displayName });
    } else {
      toast({ title: "Sign in failed", description: "Firebase not configured yet. Add your Firebase credentials to enable sign-in.", variant: "destructive" });
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
    setUser(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const tagsArr = form.tags.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 5);
    submitMutation.mutate(
      {
        data: {
          name: form.name, url: form.url, description: form.description,
          fullDescription: form.fullDescription, category: form.category,
          pricing: form.pricing, isIndianFriendly: form.isIndianFriendly,
          tags: tagsArr, submittedBy: user.email,
        },
      },
      {
        onSuccess: () => setSubmitted(true),
        onError: () => toast({ title: "Submission failed", description: "Please try again.", variant: "destructive" }),
      }
    );
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#0A0A0A] pt-14 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <CheckCircle className="w-12 h-12 text-[#22C55E] mx-auto mb-4" />
          <h2 className="font-heading font-bold text-xl text-[#F5F5F5] mb-2">Submitted.</h2>
          <p className="text-[#888] text-sm">We'll review it within 48 hours.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] pt-14">
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center gap-2 mb-2">
          <Sword className="w-5 h-5 text-[#FF4500]" />
          <h1 className="font-heading font-bold text-2xl text-[#F5F5F5]">Submit a Tool</h1>
        </div>
        <p className="text-[#888] text-sm mb-8">Add a tool to the arsenal. We review every submission.</p>

        {!user ? (
          <div className="bg-[#111] border border-[#222] rounded-[4px] p-8 text-center">
            <LogIn className="w-10 h-10 text-[#444] mx-auto mb-4" />
            <p className="text-[#888] text-sm mb-6">Sign in with Google to submit a tool.</p>
            <button onClick={handleGoogleSignIn}
              className="flex items-center gap-2 mx-auto px-5 py-3 bg-[#F5F5F5] hover:bg-white text-[#0A0A0A] font-medium text-sm rounded-[4px] transition-colors">
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign in with Google
            </button>
            <p className="text-[#444] text-[11px] font-mono mt-4">Firebase authentication required. Add your Firebase config to enable.</p>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between bg-[#111] border border-[#222] rounded-[4px] px-4 py-3 mb-6">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-[#FF4500] flex items-center justify-center text-white text-xs font-bold">
                  {(user.displayName || user.email)[0].toUpperCase()}
                </div>
                <span className="text-sm text-[#888]">{user.displayName || user.email}</span>
              </div>
              <button onClick={handleSignOut} className="text-xs text-[#888] hover:text-[#F5F5F5] transition-colors font-mono">Sign out</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-mono text-[#888] mb-1.5 uppercase tracking-wide">Tool Name *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-[#111] border border-[#222] focus:border-[#FF4500] rounded-[4px] px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#444] outline-none transition-colors"
                  placeholder="e.g. Cursor" />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#888] mb-1.5 uppercase tracking-wide">Tool URL *</label>
                <input required type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })}
                  className="w-full bg-[#111] border border-[#222] focus:border-[#FF4500] rounded-[4px] px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#444] outline-none transition-colors"
                  placeholder="https://example.com" />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#888] mb-1.5 uppercase tracking-wide">One-line Description * (max 100 chars)</label>
                <input required maxLength={100} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-[#111] border border-[#222] focus:border-[#FF4500] rounded-[4px] px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#444] outline-none transition-colors"
                  placeholder="What does this tool do?" />
                <p className="text-[10px] text-[#444] font-mono mt-1">{form.description.length}/100</p>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#888] mb-1.5 uppercase tracking-wide">Full Description * (max 500 chars)</label>
                <textarea required maxLength={500} rows={4} value={form.fullDescription} onChange={(e) => setForm({ ...form, fullDescription: e.target.value })}
                  className="w-full bg-[#111] border border-[#222] focus:border-[#FF4500] rounded-[4px] px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#444] outline-none transition-colors resize-none"
                  placeholder="Detailed description of the tool..." />
                <p className="text-[10px] text-[#444] font-mono mt-1">{form.fullDescription.length}/500</p>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#888] mb-1.5 uppercase tracking-wide">Category *</label>
                <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full bg-[#111] border border-[#222] focus:border-[#FF4500] rounded-[4px] px-4 py-2.5 text-sm text-[#F5F5F5] outline-none transition-colors">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#888] mb-2 uppercase tracking-wide">Pricing *</label>
                <div className="flex gap-3">
                  {(["free", "freemium", "paid"] as const).map((p) => (
                    <label key={p} className={`flex items-center gap-2 px-4 py-2.5 border rounded-[4px] cursor-pointer text-sm transition-colors ${
                      form.pricing === p ? "border-[#FF4500] text-[#FF4500]" : "border-[#222] text-[#888] hover:border-[#333]"
                    }`}>
                      <input type="radio" name="pricing" value={p} checked={form.pricing === p}
                        onChange={() => setForm({ ...form, pricing: p })} className="hidden" />
                      <span className="capitalize">{p}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <label className="text-xs font-mono text-[#888] uppercase tracking-wide">Indian-friendly?</label>
                  <span className="group relative">
                    <Info className="w-3 h-3 text-[#444] cursor-help" />
                    <div className="hidden group-hover:block absolute bottom-5 left-0 bg-[#1a1a1a] border border-[#333] rounded-[4px] px-3 py-2 w-52 z-10">
                      <p className="text-[11px] text-[#888]">Available in India with reasonable pricing, generous free tier, or built by an Indian team.</p>
                    </div>
                  </span>
                </div>
                <button type="button" onClick={() => setForm({ ...form, isIndianFriendly: !form.isIndianFriendly })}
                  className={`flex items-center gap-2 px-4 py-2.5 border rounded-[4px] text-sm transition-colors ${
                    form.isIndianFriendly ? "border-[#FF4500] text-[#FF4500]" : "border-[#222] text-[#888] hover:border-[#333]"
                  }`}>
                  <span>🇮🇳</span>
                  <span>{form.isIndianFriendly ? "Yes, Indian-friendly" : "Not specifically"}</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#888] mb-1.5 uppercase tracking-wide">Tags (comma-separated, max 5)</label>
                <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  className="w-full bg-[#111] border border-[#222] focus:border-[#FF4500] rounded-[4px] px-4 py-2.5 text-sm text-[#F5F5F5] placeholder-[#444] outline-none transition-colors"
                  placeholder="coding, ai, api" />
              </div>

              <button type="submit" disabled={submitMutation.isPending}
                className="w-full py-3 bg-[#FF4500] hover:bg-[#FF5500] text-white font-medium rounded-[4px] transition-colors disabled:opacity-50">
                {submitMutation.isPending ? "Submitting..." : "Submit Tool"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
