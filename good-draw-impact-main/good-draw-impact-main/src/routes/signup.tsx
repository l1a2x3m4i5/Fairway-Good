import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Loader2, Check, Heart } from "lucide-react";
import { z } from "zod";
import { formatINR, PLAN_PRICES } from "@/lib/format";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface SignupSearch {
  plan?: "monthly" | "yearly";
  charity?: string;
}

export const Route = createFileRoute("/signup")({
  head: () => ({ meta: [{ title: "Sign up — Fairway Good" }] }),
  validateSearch: (s: Record<string, unknown>): SignupSearch => ({
    plan: s.plan === "yearly" ? "yearly" : s.plan === "monthly" ? "monthly" : undefined,
    charity: typeof s.charity === "string" ? s.charity : undefined,
  }),
  component: SignupPage,
});

const schema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(100),
  email: z.string().trim().email().max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

interface Charity { id: string; name: string }

function SignupPage() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const { user, role, loading: authLoading } = useAuth();
  const [step, setStep] = useState<"form" | "processing">("form");
  const [plan, setPlan] = useState<"monthly" | "yearly">(search.plan ?? "monthly");
  const [charityId, setCharityId] = useState<string>(search.charity ?? "");
  const [charities, setCharities] = useState<Charity[]>([]);
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.from("charities").select("id, name").then(({ data }) => {
      const list = (data ?? []) as Charity[];
      setCharities(list);
      if (!charityId && list[0]) setCharityId(list[0].id);
    });
  }, []);

  useEffect(() => {
    if (!authLoading && user && step === "form") navigate({ to: role === "admin" ? "/admin" : "/dashboard" });
  }, [user, role, authLoading, step, navigate]);

  const price = PLAN_PRICES[plan];
  const monthlyEquivalent = plan === "monthly" ? price : Math.round(price / 12);
  const charityContribution = Math.round(monthlyEquivalent * 0.1);
  const selectedCharity = charities.find((c) => c.id === charityId);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    if (!charityId) { toast.error("Please choose a charity"); return; }

    setLoading(true);
    setStep("processing");

    // Simulated payment delay
    await new Promise((r) => setTimeout(r, 2200));

    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: { full_name: parsed.data.full_name },
      },
    });
    if (error || !data.user) {
      setLoading(false); setStep("form");
      toast.error(error?.message ?? "Signup failed");
      return;
    }

    // Update profile with subscription details
    const renewal = new Date();
    if (plan === "monthly") renewal.setMonth(renewal.getMonth() + 1);
    else renewal.setFullYear(renewal.getFullYear() + 1);

    const { error: pErr } = await supabase
      .from("profiles")
      .update({
        full_name: parsed.data.full_name,
        subscription_status: "active",
        subscription_plan: plan,
        subscription_renewal_date: renewal.toISOString(),
        charity_id: charityId,
      })
      .eq("id", data.user.id);

    if (pErr) console.error(pErr);

    toast.success("Welcome to Fairway Good!");
    navigate({ to: "/dashboard" });
  };

  if (step === "processing") {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="flex-1 flex items-center justify-center px-4">
          <Card className="p-12 max-w-md w-full text-center bg-card/70 border-border/50">
            <Loader2 className="size-12 mx-auto text-primary animate-spin mb-6" />
            <h2 className="text-xl font-semibold mb-2">Processing your subscription...</h2>
            <p className="text-sm text-muted-foreground">Securely confirming your {plan} plan.</p>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-5xl w-full px-4 py-12 grid gap-8 md:grid-cols-[1.2fr_1fr]">
        <Card className="p-8 bg-card/70 border-border/50">
          <h1 className="text-2xl font-bold mb-1">Create your account</h1>
          <p className="text-sm text-muted-foreground mb-6">It takes less than a minute.</p>

          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Full name</Label>
              <Input id="full_name" required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>

            <div className="space-y-2">
              <Label>Plan</Label>
              <div className="grid grid-cols-2 gap-2">
                {(["monthly", "yearly"] as const).map((p) => (
                  <button type="button" key={p} onClick={() => setPlan(p)}
                    className={`p-4 rounded-lg border text-left transition-all ${plan === p ? "border-primary bg-primary/5 shadow-gold/40" : "border-border bg-background/40 hover:border-border/80"}`}>
                    <div className="text-xs uppercase tracking-wide opacity-70">{p}</div>
                    <div className="font-bold">{formatINR(PLAN_PRICES[p])}</div>
                    {p === "yearly" && <div className="text-xs text-primary mt-1">Save ₹1,700</div>}
                    {plan === p && <Check className="size-4 text-primary mt-1" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Charity</Label>
              <Select value={charityId} onValueChange={setCharityId}>
                <SelectTrigger><SelectValue placeholder="Choose a charity" /></SelectTrigger>
                <SelectContent>
                  {charities.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" disabled={loading} className="w-full bg-gradient-gold text-primary-foreground hover:opacity-90 shadow-gold mt-2">
              Subscribe — {formatINR(price)}
            </Button>
            <p className="text-xs text-muted-foreground text-center">MVP mode — no real payment is processed.</p>
          </form>

          <p className="text-sm text-muted-foreground text-center mt-6">
            Already a member? <Link to="/login" className="text-primary hover:underline">Log in</Link>
          </p>
        </Card>

        <Card className="p-8 bg-gradient-gold text-primary-foreground border-0 shadow-gold h-fit md:sticky md:top-24">
          <div className="text-xs uppercase tracking-wide opacity-80 mb-2">Live preview</div>
          <h3 className="text-2xl font-bold mb-4">{plan === "monthly" ? "Monthly plan" : "Yearly plan"}</h3>
          <div className="space-y-2 text-sm opacity-90">
            <div className="flex justify-between"><span>Plan price</span><span className="font-semibold">{formatINR(price)}</span></div>
            <div className="flex justify-between"><span>Monthly equivalent</span><span className="font-semibold">{formatINR(monthlyEquivalent)}</span></div>
          </div>
          <div className="border-t border-primary-foreground/20 my-5" />
          <div className="flex items-start gap-3">
            <Heart className="size-5 mt-0.5" />
            <div>
              <div className="font-semibold">You'll contribute {formatINR(charityContribution)}/mo</div>
              <div className="text-sm opacity-80">to {selectedCharity?.name ?? "your chosen charity"}.</div>
            </div>
          </div>
          <p className="text-xs opacity-70 mt-6">Increase this anytime from your dashboard.</p>
        </Card>
      </main>
    </div>
  );
}
