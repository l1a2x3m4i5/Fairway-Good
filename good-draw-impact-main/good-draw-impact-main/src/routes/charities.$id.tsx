import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Calendar, ArrowLeft, Heart } from "lucide-react";

export const Route = createFileRoute("/charities/$id")({
  head: () => ({ meta: [{ title: "Charity — Fairway Good" }] }),
  component: CharityDetail,
});

interface Charity {
  id: string;
  name: string;
  description: string;
  image_url: string | null;
  is_featured: boolean;
  upcoming_events: { event_name: string; event_date: string }[];
}

function CharityDetail() {
  const { id } = useParams({ from: "/charities/$id" });
  const [c, setC] = useState<Charity | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("charities").select("*").eq("id", id).maybeSingle()
      .then(({ data }) => { setC(data as Charity | null); setLoading(false); });
  }, [id]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8 py-12">
        <Link to="/charities" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="size-4" /> All charities
        </Link>

        {loading ? (
          <div className="h-96 animate-pulse rounded-2xl bg-card/40" />
        ) : !c ? (
          <p className="text-center text-muted-foreground py-12">Charity not found.</p>
        ) : (
          <>
            <Card className="overflow-hidden bg-card/60 border-border/50 mb-8">
              <div className="aspect-[21/9] bg-muted overflow-hidden">
                {c.image_url && <img src={c.image_url} alt={c.name} className="w-full h-full object-cover" />}
              </div>
              <div className="p-8 md:p-10">
                <h1 className="text-3xl md:text-5xl font-bold mb-4">{c.name}</h1>
                <p className="text-muted-foreground text-lg leading-relaxed">{c.description}</p>
                <Button asChild className="mt-8 bg-gradient-gold text-primary-foreground hover:opacity-90 shadow-gold">
                  <Link to="/signup" search={{ charity: c.id }}>
                    <Heart className="mr-2 size-4" /> Choose this charity
                  </Link>
                </Button>
              </div>
            </Card>

            {c.upcoming_events?.length > 0 && (
              <Card className="p-8 bg-card/60 border-border/50">
                <h2 className="text-2xl font-bold mb-6">Upcoming events</h2>
                <ul className="space-y-3">
                  {c.upcoming_events.map((ev, i) => (
                    <li key={i} className="flex items-center justify-between p-4 rounded-lg bg-background/40 border border-border/40">
                      <div className="flex items-center gap-3">
                        <Calendar className="size-5 text-primary" />
                        <span className="font-medium">{ev.event_name}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {new Date(ev.event_date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
