import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { ArrowRight, Sparkles, Trophy, HeartHandshake, ChartLine, Heart } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fairway Good — Play. Win. Give back." },
      { name: "description", content: "A monthly subscription that turns golf scores into prize draws and charity donations. Win monthly cash prizes while supporting causes you care about." },
    ],
  }),
  component: HomePage,
});

interface Charity {
  id: string;
  name: string;
  description: string;
  image_url: string | null;
  is_featured: boolean;
}

function HomePage() {
  const [featured, setFeatured] = useState<Charity | null>(null);

  useEffect(() => {
    supabase.from("charities").select("*").eq("is_featured", true).maybeSingle()
      .then(({ data }) => setFeatured(data as Charity | null));
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-24 md:pt-32 md:pb-40 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass text-xs text-muted-foreground mb-6">
            <Sparkles className="size-3 text-primary" />
            10% of every subscription goes to charity — minimum.
          </div>
          <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold tracking-tighter max-w-4xl mx-auto leading-[1.05]">
            Play. Win. <span className="text-gradient-gold">Give back.</span>
          </h1>
          <p className="mt-6 text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            Submit your golf scores each month. Win cash prizes when your numbers come up.
            And support the charities you love — automatically.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
            <Button asChild size="lg" className="bg-gradient-gold text-primary-foreground hover:opacity-90 shadow-gold h-12 px-8 text-base">
              <Link to="/signup">Subscribe & Enter Draw <ArrowRight className="ml-1 size-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 px-8 text-base">
              <Link to="/charities">Browse charities</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">How it works</h2>
          <p className="mt-3 text-muted-foreground">Four simple steps to a more meaningful round.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-4">
          {[
            { icon: Sparkles, title: "Subscribe", text: "Pick a plan from ₹850/month." },
            { icon: ChartLine, title: "Enter scores", text: "Add up to 5 rolling scores (1–45)." },
            { icon: Trophy, title: "Monthly draw", text: "5 numbers drawn — match 3, 4 or 5." },
            { icon: HeartHandshake, title: "Win & give", text: "Cash to you. Donations to charity." },
          ].map((s, i) => (
            <Card key={s.title} className="p-6 bg-card/60 border-border/50 hover:border-primary/40 transition-colors">
              <div className="size-10 rounded-lg bg-gradient-gold flex items-center justify-center mb-4 shadow-gold">
                <s.icon className="size-5 text-primary-foreground" />
              </div>
              <div className="text-xs text-primary font-semibold mb-1">STEP {i + 1}</div>
              <h3 className="font-semibold text-lg mb-1">{s.title}</h3>
              <p className="text-sm text-muted-foreground">{s.text}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Prize pool breakdown */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Where the prize pool goes</h2>
          <p className="mt-3 text-muted-foreground">Every subscription feeds the monthly pot.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { match: "5 matches", pct: "40%", note: "Jackpot — rolls over if no winner", featured: true },
            { match: "4 matches", pct: "35%", note: "Shared equally between winners" },
            { match: "3 matches", pct: "25%", note: "Shared equally between winners" },
          ].map((p) => (
            <Card key={p.match} className={`p-8 text-center ${p.featured ? "bg-gradient-gold text-primary-foreground border-0 shadow-gold" : "bg-card/60 border-border/50"}`}>
              <div className="text-sm font-medium opacity-80">{p.match}</div>
              <div className="text-5xl font-bold my-3">{p.pct}</div>
              <div className="text-sm opacity-80">{p.note}</div>
            </Card>
          ))}
        </div>
      </section>

      {/* Featured charity */}
      {featured && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <Card className="overflow-hidden bg-card/60 border-border/50 grid md:grid-cols-2">
            <div className="aspect-[4/3] md:aspect-auto bg-muted overflow-hidden">
              {featured.image_url && (
                <img src={featured.image_url} alt={featured.name} className="w-full h-full object-cover" loading="lazy" />
              )}
            </div>
            <div className="p-8 md:p-12 flex flex-col justify-center">
              <div className="inline-flex w-fit items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium mb-4">
                <Heart className="size-3" /> This month's spotlight
              </div>
              <h3 className="text-3xl md:text-4xl font-bold mb-3">{featured.name}</h3>
              <p className="text-muted-foreground mb-6">{featured.description}</p>
              <Button asChild className="w-fit bg-gradient-gold text-primary-foreground hover:opacity-90">
                <Link to="/charities/$id" params={{ id: featured.id }}>Learn more</Link>
              </Button>
            </div>
          </Card>
        </section>
      )}

      {/* Impact counter */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <Card className="p-10 md:p-16 text-center bg-card/40 border-border/50">
          <div className="text-sm text-primary font-semibold mb-2">CHARITY IMPACT</div>
          <div className="text-5xl md:text-7xl font-bold text-gradient-gold mb-3">₹4.2L+</div>
          <p className="text-muted-foreground">contributed by Fairway Good members so far.</p>
        </Card>
      </section>

      <SiteFooter />
    </div>
  );
}
