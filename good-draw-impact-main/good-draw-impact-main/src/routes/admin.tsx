import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — Fairway Good" }] }),
  component: AdminPage,
});

function AdminPage() {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) navigate({ to: "/login" });
    else if (role !== "admin") navigate({ to: "/dashboard" });
  }, [user, role, loading, navigate]);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold mb-2">Admin panel</h1>
        <p className="text-muted-foreground mb-8">Draws · Winners · Charities · Users · Reports</p>
        <Card className="p-12 text-center bg-card/60 border-border/50">
          <p className="text-lg font-semibold mb-1">Coming in Phase 2</p>
          <p className="text-sm text-muted-foreground">The full admin panel (draws, winners, charity management, users, reports) will be built next.</p>
        </Card>
      </main>
    </div>
  );
}
