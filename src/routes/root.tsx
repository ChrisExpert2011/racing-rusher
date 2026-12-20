import { createRootRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { Icon } from "../components/Icon";
import { ToastHost } from "../components/ToastHost";
import { ShopProvider } from "../store/ShopContext";

function RootLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <ShopProvider>
      <div className="app-shell">
        <Header />
        <main id="main"><Outlet /></main>
        <Footer />
        <ToastHost />
        <Link to="/contact" className="floating-help" aria-label="Get help"><Icon name="headset" size={22} /></Link>
      </div>
    </ShopProvider>
  );
}

export const rootRoute = createRootRoute({ component: RootLayout });
