import { useState, useRef, useEffect, useCallback } from "react";
import { Sparkles, X, Send, Sword } from "lucide-react";
import { useChatWithBot } from "@workspace/api-client-react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

const QUICK_REPLIES = ["Best free tools", "Tools for students", "Made in India"];

export function Chatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: "assistant", content: "I am hatiyar bot. Tell me what you are building and I will find the right tool for you." },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const chatMutation = useChatWithBot();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, chatMutation.isPending]);

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");

    chatMutation.mutate(
      { data: { messages: newMessages } },
      {
        onSuccess: (data: { reply: string }) => {
          setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
        },
        onError: () => {
          setMessages((prev) => [...prev, { role: "assistant", content: "Something went wrong. Please try again." }]);
        },
      }
    );
  }, [messages, chatMutation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        className="fixed bottom-6 right-6 z-50 w-12 h-12 bg-[#FF4500] hover:bg-[#FF5500] text-white rounded-full flex items-center justify-center shadow-lg transition-all hover:scale-105"
        style={{ boxShadow: "0 0 20px rgba(255,69,0,0.3)" }}
        aria-label="Open hatiyar bot"
      >
        {open ? <X className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
      </button>

      {open && (
        <div className="animate-slide-up fixed z-50 bg-[#111] border border-[#222] rounded-[4px] flex flex-col overflow-hidden shadow-2xl"
          style={{
            bottom: "5rem",
            right: "1.5rem",
            width: "min(380px, calc(100vw - 3rem))",
            height: "min(520px, calc(100vh - 7rem))",
          }}>
          <div className="px-4 py-3 border-b border-[#222] flex items-center gap-2 shrink-0">
            <Sword className="w-4 h-4 text-[#FF4500]" />
            <div>
              <p className="font-heading font-bold text-sm text-[#F5F5F5]">hatiyar bot</p>
              <p className="text-[10px] text-[#888] font-mono">find your tool</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-2 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                {msg.role === "assistant" && (
                  <div className="w-6 h-6 rounded-full bg-[#FF4500] flex items-center justify-center shrink-0 mt-0.5">
                    <Sword className="w-3 h-3 text-white" />
                  </div>
                )}
                <div className={`max-w-[80%] text-xs leading-relaxed px-3 py-2 rounded-[4px] ${
                  msg.role === "user"
                    ? "bg-[#FF4500] text-white ml-auto"
                    : "bg-[#1a1a1a] border border-[#222] text-[#F5F5F5]"
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}

            {chatMutation.isPending && (
              <div className="flex gap-2 items-center">
                <div className="w-6 h-6 rounded-full bg-[#FF4500] flex items-center justify-center shrink-0">
                  <Sword className="w-3 h-3 text-white" />
                </div>
                <div className="bg-[#1a1a1a] border border-[#222] rounded-[4px] px-3 py-2 flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="w-1.5 h-1.5 bg-[#888] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {messages.length <= 1 && (
            <div className="px-4 pb-2 flex gap-2 flex-wrap shrink-0">
              {QUICK_REPLIES.map((r) => (
                <button key={r} onClick={() => sendMessage(r)}
                  className="text-[10px] px-2 py-1 border border-[#333] text-[#888] hover:border-[#FF4500] hover:text-[#FF4500] rounded-[4px] transition-colors font-mono">
                  {r}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="px-4 pb-4 pt-2 border-t border-[#222] flex gap-2 shrink-0">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask me anything..."
              className="flex-1 bg-[#0A0A0A] border border-[#222] focus:border-[#FF4500] rounded-[4px] px-3 py-2 text-xs text-[#F5F5F5] placeholder-[#444] outline-none transition-colors"
              disabled={chatMutation.isPending}
            />
            <button type="submit" disabled={chatMutation.isPending || !input.trim()}
              className="p-2 bg-[#FF4500] hover:bg-[#FF5500] disabled:opacity-40 text-white rounded-[4px] transition-colors">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
