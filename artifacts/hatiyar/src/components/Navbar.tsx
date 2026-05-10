import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Search, Github, Menu, X, Sword } from "lucide-react";

const NAV_LINKS = [
  { label: "Tools", href: "/" },
  { label: "Categories", href: "/categories" },
  { label: "Digest", href: "/digest" },
  { label: "Submit Tool", href: "/submit" },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [location] = useLocation();

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-[#222]" style={{ backdropFilter: "blur(12px)", background: "rgba(10,10,10,0.85)" }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-1.5 shrink-0">
          <Sword className="w-4 h-4 text-[#FF4500]" />
          <span className="font-heading font-bold text-lg text-[#F5F5F5] tracking-tight">hatiyar</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href}
              className={`text-sm transition-colors ${location === l.href ? "text-[#FF4500]" : "text-[#888] hover:text-[#F5F5F5]"}`}>
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/search" className="text-[#888] hover:text-[#F5F5F5] transition-colors">
            <Search className="w-4 h-4" />
          </Link>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-[#888] hover:text-[#F5F5F5] transition-colors">
            <Github className="w-4 h-4" />
          </a>
          <button className="md:hidden text-[#888] hover:text-[#F5F5F5]" onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-[#222] bg-[#0A0A0A]">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href}
              className="block px-6 py-3 text-sm text-[#888] hover:text-[#F5F5F5] hover:bg-[#111] border-b border-[#1a1a1a] transition-colors"
              onClick={() => setMenuOpen(false)}>
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
