import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export function SiteHeader() {
  const { user, profile, role, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/charities", label: "Charities" },
    { to: "/pricing", label: "Pricing" },
  ];

  return (
    <header className="sticky top-0 z-40 glass border-b border-border/40">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="size-9 rounded-xl bg-gradient-gold flex items-center justify-center font-bold text-primary-foreground shadow-gold">
            FG
          </div>
          <span className="font-display font-bold text-lg tracking-tight">
            Fairway <span className="text-gradient-gold">Good</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              activeProps={{ className: "text-foreground font-medium" }}
              activeOptions={{ exact: l.to === "/" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate({ to: role === "admin" ? "/admin" : "/dashboard" })}>
                {profile?.full_name?.split(" ")[0] ?? "Account"}
              </Button>
              <Button variant="outline" size="sm" onClick={signOut}>Sign out</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate({ to: "/login" })}>Log in</Button>
              <Button size="sm" className="bg-gradient-gold text-primary-foreground hover:opacity-90 shadow-gold" onClick={() => navigate({ to: "/signup" })}>
                Get started
              </Button>
            </>
          )}
        </div>

        <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-border/40 px-4 py-4 flex flex-col gap-3 bg-background/95">
          {navLinks.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="text-sm py-2">
              {l.label}
            </Link>
          ))}
          {user ? (
            <>
              <Button variant="outline" onClick={() => { setOpen(false); navigate({ to: role === "admin" ? "/admin" : "/dashboard" }); }}>Dashboard</Button>
              <Button variant="ghost" onClick={signOut}>Sign out</Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => { setOpen(false); navigate({ to: "/login" }); }}>Log in</Button>
              <Button className="bg-gradient-gold text-primary-foreground" onClick={() => { setOpen(false); navigate({ to: "/signup" }); }}>Get started</Button>
            </>
          )}
        </div>
      )}
    </header>
  );
}
