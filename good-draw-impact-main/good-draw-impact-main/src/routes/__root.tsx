import { Outlet, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import appCss from "../styles.css?url";
import { AuthProvider } from "@/contexts/AuthContext";
import { Toaster } from "@/components/ui/sonner";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-gradient-gold">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">The page you're looking for doesn't exist.</p>
        <a href="/" className="mt-6 inline-flex items-center justify-center rounded-md bg-gradient-gold text-primary-foreground px-4 py-2 text-sm font-medium">
          Go home
        </a>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Fairway Good — Subscribe, play, win, give back" },
      { name: "description", content: "A monthly subscription that turns golf scores into prize draws and charity donations." },
      { property: "og:title", content: "Fairway Good — Subscribe, play, win, give back" },
      { property: "og:description", content: "A monthly subscription that turns golf scores into prize draws and charity donations." },
      { property: "og:type", content: "website" },
      { name: "twitter:title", content: "Fairway Good — Subscribe, play, win, give back" },
      { name: "twitter:description", content: "A monthly subscription that turns golf scores into prize draws and charity donations." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/ec535aeb-923a-4b1b-bc3c-5941468162d8/id-preview-737d1199--7dbbaf96-b821-4b11-8fe8-30ae59e50f35.lovable.app-1777443627034.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/ec535aeb-923a-4b1b-bc3c-5941468162d8/id-preview-737d1199--7dbbaf96-b821-4b11-8fe8-30ae59e50f35.lovable.app-1777443627034.png" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <AuthProvider>
      <Outlet />
      <Toaster position="top-center" />
    </AuthProvider>
  );
}
