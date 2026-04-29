import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Sparkles } from "lucide-react";
import { formatINR, PLAN_PRICES } from "@/lib/format";

export const Route = createFileRoute("/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — Fairway Good" },
      { name: "description", content: "Monthly and yearly subscription plans starting at ₹850/month." },
    ],
  }),
  component: PricingPage,
});

const features = [
  "Monthly prize draws",
  "Up to 5 rolling golf scores",
  "Charity contribution (min 10%)",
  "Choose your charity",
  "Win history & receipts",
  "Cancel anytime",
];

function PricingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-14">
          <h1 className="text-4xl md:text-5xl font-bold mb-3">Simple, <span className="text-gradient-gold">honest pricing</span></h1>
          <p className="text-muted-foreground">Cancel anytime. Charity always wins.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 max-w-3xl mx-auto">
          {/* Monthly */}
          <Card className="p-8 bg-card/60 border-border/50 flex flex-col">
            <h3 className="text-xl font-semibold">Monthly</h3>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-5xl font-bold">{formatINR(PLAN_PRICES.monthly)}</span>
              <span className="text-muted-foreground">/month</span>
            </div>
            <p className="text-sm text-muted-foreground mt-2">Billed monthly. Cancel anytime.</p>
            <ul className="mt-6 space-y-3 flex-1">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm">
                  <Check className="size-4 text-primary" /> {f}
                </li>
              ))}
            </ul>
            <Button asChild className="mt-8" variant="outline">
              <Link to="/signup" search={{ plan: "monthly" }}>Choose monthly</Link>
            </Button>
          </Card>

          {/* Yearly */}
          <Card className="p-8 bg-gradient-gold text-primary-foreground border-0 shadow-gold relative flex flex-col">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-background text-foreground text-xs font-semibold flex items-center gap-1">
              <Sparkles className="size-3 text-primary" /> Save ₹1,700
            </div>
            <h3 className="text-xl font-semibold">Yearly</h3>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-5xl font-bold">{formatINR(PLAN_PRICES.yearly)}</span>
              <span className="opacity-80">/year</span>
            </div>
            <p className="text-sm opacity-80 mt-2">Equivalent to ₹708/month.</p>
            <ul className="mt-6 space-y-3 flex-1">
              {features.map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm">
                  <Check className="size-4" /> {f}
                </li>
              ))}
            </ul>
            <Button asChild className="mt-8 bg-background text-foreground hover:bg-background/90">
              <Link to="/signup" search={{ plan: "yearly" }}>Choose yearly</Link>
            </Button>
          </Card>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
