import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Heart, Trophy, BadgeCheck, AlertCircle, Pencil, Trash2, Upload } from "lucide-react";
import { formatINR, planMonthlyEquivalent } from "@/lib/format";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Fairway Good" }] }),
  component: DashboardPage,
});

interface Score { id: string; score: number; date: string }
interface Charity { id: string; name: string; description: string; image_url: string | null }
interface DrawMonth { id: string; month_year: string; drawn_numbers: number[] | null; status: string }
interface Entry {
  id: string; draw_month_id: string; user_scores: number[]; matched_count: number;
  prize_amount: number; payment_status: string; proof_url: string | null;
  draw_months: { month_year: string; drawn_numbers: number[] | null } | null;
}

function DashboardPage() {
  const { user, profile, role, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate({ to: "/login" }); return; }
    if (role === "admin") { navigate({ to: "/admin" }); return; }
  }, [user, role, authLoading, navigate]);

  if (authLoading || !user || !profile) {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="flex-1 flex items-center justify-center">
          <div className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </main>
      </div>
    );
  }

  const isInactive = profile.subscription_status !== "active";

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold">Hi, {profile.full_name.split(" ")[0]} 👋</h1>
          <p className="text-muted-foreground mt-1">Your monthly draw, your impact.</p>
        </div>

        {isInactive && (
          <Card className="p-4 mb-6 bg-destructive/10 border-destructive/40 flex items-start gap-3">
            <AlertCircle className="size-5 text-destructive mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Your subscription is {profile.subscription_status}</p>
              <p className="text-sm text-muted-foreground">Reactivate to add scores and enter draws.</p>
            </div>
            <Button asChild size="sm" variant="outline"><Link to="/pricing">Reactivate</Link></Button>
          </Card>
        )}

        <TopCards onRefresh={refreshProfile} />

        <Tabs defaultValue="scores" className="mt-10">
          <TabsList className="grid grid-cols-3 max-w-md">
            <TabsTrigger value="scores">Scores</TabsTrigger>
            <TabsTrigger value="charity">Charity</TabsTrigger>
            <TabsTrigger value="draws">Draws</TabsTrigger>
          </TabsList>
          <TabsContent value="scores" className="mt-6"><ScoresTab disabled={isInactive} /></TabsContent>
          <TabsContent value="charity" className="mt-6"><CharityTab onRefresh={refreshProfile} /></TabsContent>
          <TabsContent value="draws" className="mt-6"><DrawsTab /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function TopCards({ onRefresh }: { onRefresh: () => Promise<void> }) {
  const { profile, user } = useAuth();
  const [charity, setCharity] = useState<Charity | null>(null);
  const [stats, setStats] = useState({ totalWon: 0, draws: 0 });

  useEffect(() => {
    if (profile?.charity_id) {
      supabase.from("charities").select("*").eq("id", profile.charity_id).maybeSingle()
        .then(({ data }) => setCharity(data as Charity | null));
    }
    if (user) {
      supabase.from("draw_entries").select("prize_amount").eq("user_id", user.id)
        .then(({ data }) => {
          const list = data ?? [];
          setStats({ totalWon: list.reduce((s, e: any) => s + Number(e.prize_amount || 0), 0), draws: list.length });
        });
    }
  }, [profile?.charity_id, user]);

  const cancel = async () => {
    if (!user) return;
    if (!confirm("Cancel your subscription? You can re-subscribe anytime.")) return;
    const { error } = await supabase.from("profiles").update({ subscription_status: "cancelled" }).eq("id", user.id);
    if (error) return toast.error(error.message);
    toast.success("Subscription cancelled.");
    onRefresh();
  };

  if (!profile) return null;

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card className="p-6 bg-card/60 border-border/50">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-muted-foreground uppercase tracking-wide">Subscription</span>
          <Badge className={profile.subscription_status === "active" ? "bg-success text-success-foreground" : "bg-destructive/20 text-destructive border-destructive/40"}>
            {profile.subscription_status}
          </Badge>
        </div>
        <div className="font-semibold capitalize text-lg">{profile.subscription_plan ?? "—"} plan</div>
        <div className="text-sm text-muted-foreground mt-1">
          Renews: {profile.subscription_renewal_date ? new Date(profile.subscription_renewal_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
        </div>
        {profile.subscription_status === "active" && (
          <Button onClick={cancel} variant="outline" size="sm" className="mt-4 w-full">Cancel subscription</Button>
        )}
      </Card>

      <Card className="p-6 bg-card/60 border-border/50">
        <div className="flex items-center gap-2 mb-2">
          <Trophy className="size-4 text-primary" />
          <span className="text-xs text-muted-foreground uppercase tracking-wide">Winnings</span>
        </div>
        <div className="text-3xl font-bold text-gradient-gold">{formatINR(stats.totalWon)}</div>
        <div className="text-sm text-muted-foreground mt-1">{stats.draws} draw{stats.draws === 1 ? "" : "s"} participated</div>
      </Card>

      <Card className="p-6 bg-card/60 border-border/50">
        <div className="flex items-center gap-2 mb-2">
          <Heart className="size-4 text-primary" />
          <span className="text-xs text-muted-foreground uppercase tracking-wide">Charity</span>
        </div>
        <div className="font-semibold">{charity?.name ?? "Not selected"}</div>
        <div className="text-sm text-muted-foreground mt-1">{profile.charity_percentage}% of your subscription</div>
      </Card>
    </div>
  );
}

function ScoresTab({ disabled }: { disabled: boolean }) {
  const { user } = useAuth();
  const [scores, setScores] = useState<Score[]>([]);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [score, setScore] = useState("");
  const [editing, setEditing] = useState<Score | null>(null);
  const [editValue, setEditValue] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase.from("golf_scores").select("*").eq("user_id", user.id).order("date", { ascending: false });
    setScores((data ?? []) as Score[]);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const n = parseInt(score, 10);
    if (isNaN(n) || n < 1 || n > 45) { toast.error("Score must be between 1 and 45"); return; }
    if (!date) { toast.error("Pick a date"); return; }
    if (scores.some((s) => s.date === date)) { toast.error("You already have a score for this date — edit it instead."); return; }

    const { error } = await supabase.from("golf_scores").insert({ user_id: user.id, score: n, date });
    if (error) {
      if (error.code === "23505") toast.error("You already have a score for this date.");
      else toast.error(error.message);
      return;
    }
    setScore("");
    toast.success("Score added");
    load();
  };

  const del = async (id: string) => {
    if (!confirm("Delete this score?")) return;
    const { error } = await supabase.from("golf_scores").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Deleted"); load();
  };

  const saveEdit = async () => {
    if (!editing) return;
    const n = parseInt(editValue, 10);
    if (isNaN(n) || n < 1 || n > 45) { toast.error("Score must be between 1 and 45"); return; }
    const { error } = await supabase.from("golf_scores").update({ score: n }).eq("id", editing.id);
    if (error) return toast.error(error.message);
    setEditing(null);
    toast.success("Updated"); load();
  };

  const sortedNew = [...scores].sort((a, b) => b.date.localeCompare(a.date));
  const fiveSlots: (Score | null)[] = [...sortedNew, null, null, null, null, null].slice(0, 5);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr]">
      <Card className="p-6 bg-card/60 border-border/50 h-fit">
        <h3 className="font-semibold text-lg mb-4">Add a score</h3>
        <form onSubmit={add} className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input id="date" type="date" value={date} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="score">Score (1–45)</Label>
            <Input id="score" type="number" min={1} max={45} value={score} onChange={(e) => setScore(e.target.value)} required />
          </div>
          <Button type="submit" disabled={disabled} className="w-full bg-gradient-gold text-primary-foreground hover:opacity-90">Add score</Button>
          <p className="text-xs text-muted-foreground">Max 5 scores stored — oldest is auto-replaced when you add a 6th.</p>
        </form>
      </Card>

      <div className="space-y-6">
        <Card className="p-6 bg-card/60 border-border/50">
          <h3 className="font-semibold text-lg mb-4">Your 5 numbers</h3>
          <div className="flex gap-3 flex-wrap">
            {fiveSlots.map((s, i) => (
              <div key={i} className={`size-16 rounded-full flex items-center justify-center text-xl font-bold ${s ? "bg-gradient-gold text-primary-foreground shadow-gold" : "bg-muted text-muted-foreground border border-dashed border-border"}`}>
                {s?.score ?? "?"}
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6 bg-card/60 border-border/50">
          <h3 className="font-semibold text-lg mb-4">Score history</h3>
          {sortedNew.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No scores yet — add your first one!</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow><TableHead>Date</TableHead><TableHead>Score</TableHead><TableHead className="text-right">Actions</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {sortedNew.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell>{new Date(s.date).toLocaleDateString("en-IN")}</TableCell>
                    <TableCell className="font-semibold">{s.score}</TableCell>
                    <TableCell className="text-right space-x-1">
                      <Button size="icon" variant="ghost" onClick={() => { setEditing(s); setEditValue(String(s.score)); }}><Pencil className="size-4" /></Button>
                      <Button size="icon" variant="ghost" onClick={() => del(s.id)}><Trash2 className="size-4 text-destructive" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit score for {editing && new Date(editing.date).toLocaleDateString("en-IN")}</DialogTitle></DialogHeader>
          <div className="space-y-2 py-2">
            <Label>New score (1–45)</Label>
            <Input type="number" min={1} max={45} value={editValue} onChange={(e) => setEditValue(e.target.value)} />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={saveEdit} className="bg-gradient-gold text-primary-foreground">Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function CharityTab({ onRefresh }: { onRefresh: () => Promise<void> }) {
  const { user, profile } = useAuth();
  const [charities, setCharities] = useState<Charity[]>([]);
  const [pct, setPct] = useState(profile?.charity_percentage ?? 10);
  const [charityId, setCharityId] = useState(profile?.charity_id ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => { supabase.from("charities").select("*").then(({ data }) => setCharities((data ?? []) as Charity[])); }, []);
  useEffect(() => { setPct(profile?.charity_percentage ?? 10); setCharityId(profile?.charity_id ?? ""); }, [profile]);

  const selected = charities.find((c) => c.id === charityId);
  const monthly = profile?.subscription_plan ? planMonthlyEquivalent(profile.subscription_plan) : 850;
  const contribution = Math.round((monthly * pct) / 100);

  const save = async () => {
    if (!user) return;
    if (pct < 10) { toast.error("Minimum is 10%"); return; }
    if (!charityId) { toast.error("Choose a charity"); return; }
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ charity_id: charityId, charity_percentage: pct }).eq("id", user.id);
    setSaving(false);
    if (error) return toast.error(error.message);
    toast.success("Saved!");
    onRefresh();
  };

  return (
    <Card className="p-8 bg-card/60 border-border/50 max-w-3xl">
      {selected && (
        <div className="flex flex-col sm:flex-row gap-6 mb-8">
          {selected.image_url && <img src={selected.image_url} alt={selected.name} className="size-32 rounded-xl object-cover" />}
          <div>
            <h3 className="text-2xl font-bold mb-1">{selected.name}</h3>
            <p className="text-sm text-muted-foreground">{selected.description}</p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        <div>
          <Label>Change charity</Label>
          <Select value={charityId} onValueChange={setCharityId}>
            <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
            <SelectContent>
              {charities.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <Label>Contribution: {pct}%</Label>
            <span className="text-sm text-muted-foreground">min 10%</span>
          </div>
          <Slider value={[pct]} onValueChange={(v) => setPct(v[0])} min={10} max={100} step={5} />
        </div>

        <Card className="p-4 bg-gradient-gold text-primary-foreground border-0">
          <div className="flex items-center gap-3">
            <Heart className="size-5" />
            <div>You contribute <span className="font-bold">{formatINR(contribution)}/month</span> to {selected?.name ?? "your charity"}.</div>
          </div>
        </Card>

        <Button onClick={save} disabled={saving} className="bg-gradient-gold text-primary-foreground hover:opacity-90">Save changes</Button>
      </div>
    </Card>
  );
}

function DrawsTab() {
  const { user } = useAuth();
  const [scores, setScores] = useState<number[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [nextDraw, setNextDraw] = useState<DrawMonth | null>(null);

  const load = useCallback(async () => {
    if (!user) return;
    const [scoresRes, entriesRes, drawRes] = await Promise.all([
      supabase.from("golf_scores").select("score").eq("user_id", user.id).order("date", { ascending: false }),
      supabase.from("draw_entries").select("*, draw_months(month_year, drawn_numbers)").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("draw_months").select("*").order("month_year", { ascending: false }).limit(1),
    ]);
    setScores((scoresRes.data ?? []).map((s: any) => s.score));
    setEntries((entriesRes.data ?? []) as Entry[]);
    setNextDraw((drawRes.data ?? [])[0] as DrawMonth | null);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const uploadProof = async (entryId: string, file: File) => {
    if (!user) return;
    const path = `${user.id}/${entryId}-${Date.now()}-${file.name}`;
    const { error: upErr } = await supabase.storage.from("proofs").upload(path, file, { upsert: true });
    if (upErr) return toast.error(upErr.message);
    const { error } = await supabase.from("draw_entries").update({ proof_url: path }).eq("id", entryId);
    if (error) return toast.error(error.message);
    toast.success("Proof submitted — awaiting verification.");
    load();
  };

  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  return (
    <div className="space-y-6">
      <Card className="p-6 bg-card/60 border-border/50">
        <h3 className="font-semibold text-lg mb-2">Next draw: {nextMonth}</h3>
        <p className="text-sm text-muted-foreground mb-4">Your current entry numbers:</p>
        {scores.length === 0 ? (
          <p className="text-sm text-destructive">Add scores to enter the draw.</p>
        ) : scores.length < 5 ? (
          <>
            <div className="flex gap-2 flex-wrap mb-2">
              {scores.map((s, i) => <Badge key={i} className="text-base bg-gradient-gold text-primary-foreground border-0 px-3 py-1">{s}</Badge>)}
            </div>
            <p className="text-sm text-muted-foreground">Add {5 - scores.length} more score{5 - scores.length === 1 ? "" : "s"} to complete your entry.</p>
          </>
        ) : (
          <div className="flex gap-2 flex-wrap">
            {scores.map((s, i) => <Badge key={i} className="text-base bg-gradient-gold text-primary-foreground border-0 px-3 py-1">{s}</Badge>)}
          </div>
        )}
      </Card>

      <Card className="p-6 bg-card/60 border-border/50">
        <h3 className="font-semibold text-lg mb-4">Past draws</h3>
        {entries.length === 0 ? (
          <p className="text-sm text-muted-foreground py-6 text-center">No past draws yet.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Month</TableHead><TableHead>Drawn</TableHead><TableHead>Your scores</TableHead>
                <TableHead>Matched</TableHead><TableHead>Prize</TableHead><TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((e) => (
                <TableRow key={e.id}>
                  <TableCell>{e.draw_months?.month_year ?? "—"}</TableCell>
                  <TableCell className="text-xs">{e.draw_months?.drawn_numbers?.join(", ") ?? "—"}</TableCell>
                  <TableCell className="text-xs">{e.user_scores.join(", ")}</TableCell>
                  <TableCell><Badge className="bg-primary/20 text-primary border-primary/40">{e.matched_count}</Badge></TableCell>
                  <TableCell className="font-semibold">{formatINR(Number(e.prize_amount))}</TableCell>
                  <TableCell>
                    {e.payment_status === "paid" ? (
                      <Badge className="bg-success text-success-foreground"><BadgeCheck className="size-3 mr-1" /> Paid</Badge>
                    ) : e.proof_url ? (
                      <Badge variant="outline">Awaiting verification</Badge>
                    ) : (
                      <label className="inline-flex items-center gap-2 text-xs text-primary cursor-pointer hover:underline">
                        <Upload className="size-3" /> Upload proof
                        <input type="file" accept="image/*" className="hidden" onChange={(ev) => ev.target.files?.[0] && uploadProof(e.id, ev.target.files[0])} />
                      </label>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
    </div>
  );
}
