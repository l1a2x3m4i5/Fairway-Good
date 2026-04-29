import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { Search, Heart } from "lucide-react";

export const Route = createFileRoute("/charities")({
  head: () => ({
    meta: [
      { title: "Charities — Fairway Good" },
      { name: "description", content: "Browse the charities supported by Fairway Good members. Every subscription contributes." },
    ],
  }),
  component: CharitiesPage,
});

interface Charity {
  id: string;
  name: string;
  description: string;
  image_url: string | null;
  is_featured: boolean;
}

function CharitiesPage() {
  const [charities, setCharities] = useState<Charity[]>([]);
  const [q, setQ] = useState("");

  useEffect(() => {
    supabase.from("charities").select("*").order("is_featured", { ascending: false })
      .then(({ data }) => setCharities((data ?? []) as Charity[]));
  }, []);

  const filtered = useMemo(
    () => charities.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()) || c.description.toLowerCase().includes(q.toLowerCase())),
    [charities, q]
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Causes we <span className="text-gradient-gold">stand behind</span></h1>
          <p className="text-muted-foreground max-w-xl mx-auto">Choose one when you sign up — change it anytime from your dashboard.</p>
        </div>

        <div className="relative max-w-md mx-auto mb-10">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search charities..." className="pl-9 bg-card/60" />
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <Link key={c.id} to="/charities/$id" params={{ id: c.id }} className="group">
              <Card className="overflow-hidden bg-card/60 border-border/50 group-hover:border-primary/50 transition-all h-full">
                <div className="aspect-[16/10] bg-muted overflow-hidden">
                  {c.image_url ? (
                    <img src={c.image_url} alt={c.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center"><Heart className="size-8 text-muted-foreground" /></div>
                  )}
                </div>
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-lg">{c.name}</h3>
                    {c.is_featured && <Badge className="bg-gradient-gold text-primary-foreground border-0">Featured</Badge>}
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-3">{c.description}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
        {filtered.length === 0 && (
          <p className="text-center text-muted-foreground py-12">No charities match your search.</p>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
