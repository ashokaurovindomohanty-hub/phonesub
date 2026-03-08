import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import { AppShell } from "./components/AppShell";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useIsAdmin } from "./hooks/useQueries";
import { AdminPage } from "./pages/AdminPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LandingPage } from "./pages/LandingPage";
import { PaymentSuccessPage } from "./pages/PaymentSuccessPage";
import { ProductDetailPage } from "./pages/ProductDetailPage";
import { StorePage } from "./pages/StorePage";

export type Page =
  | "home"
  | "store"
  | "product"
  | "checkout"
  | "dashboard"
  | "admin";

export interface CheckoutData {
  productId: string;
  productName: string;
  planType: "emi" | "subscription";
  tenureMonths?: number;
  monthlyAmountINR: number;
  totalAmountINR: number;
  selectedStorage?: string;
  selectedColor?: string;
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: isAdmin } = useIsAdmin();
  const [currentPage, setCurrentPage] = useState<Page>("store");
  const [selectedProductId, setSelectedProductId] = useState<string | null>(
    null,
  );
  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);

  // Parse URL params for payment flow
  const urlParams = new URLSearchParams(window.location.search);
  const paymentStatus = urlParams.get("payment");
  const sessionId = urlParams.get("session_id");
  const planName = urlParams.get("plan") ?? "Your Phone";

  useEffect(() => {
    if (paymentStatus || sessionId) {
      const clean = new URL(window.location.href);
      clean.searchParams.delete("payment");
    }
  }, [paymentStatus, sessionId]);

  const isAuthenticated = !!identity;

  // Route guard: admin-only pages
  useEffect(() => {
    if (currentPage === "admin" && !isAdmin) {
      setCurrentPage("store");
    }
  }, [currentPage, isAdmin]);

  // Show payment success page
  if (isAuthenticated && paymentStatus === "success" && sessionId) {
    return (
      <>
        <PaymentSuccessPage
          sessionId={sessionId}
          planName={planName}
          onGoHome={() => {
            window.history.replaceState({}, "", window.location.pathname);
            window.location.href = window.location.pathname;
          }}
        />
        <Toaster richColors position="top-center" />
      </>
    );
  }

  // Loading state
  if (isInitializing) {
    return (
      <div className="min-h-screen mesh-bg flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-3xl bg-primary/20 border border-primary/30 flex items-center justify-center animate-pulse-glow">
            <div className="w-8 h-8 border-2 border-primary/40 border-t-primary rounded-full animate-spin" />
          </div>
          <span className="text-sm text-muted-foreground font-medium">
            Loading PhoneSub...
          </span>
        </div>
      </div>
    );
  }

  // Navigation helpers
  function handleSelectProduct(productId: string) {
    setSelectedProductId(productId);
    setCurrentPage("product");
  }

  function handleCheckout(data: CheckoutData) {
    if (!isAuthenticated) {
      // Prompt login for checkout
      setCheckoutData(data);
      return;
    }
    setCheckoutData(data);
    setCurrentPage("checkout");
  }

  function handleNavigate(page: Page) {
    setCurrentPage(page);
    if (page !== "product" && page !== "checkout") {
      setSelectedProductId(null);
    }
    if (page !== "checkout") {
      // don't clear checkoutData in case user goes back
    }
  }

  // Render pages for authenticated app shell
  function renderPage() {
    switch (currentPage) {
      case "store":
      case "home":
        return <StorePage onSelectProduct={handleSelectProduct} />;
      case "product":
        return selectedProductId ? (
          <ProductDetailPage
            productId={selectedProductId}
            onBack={() => setCurrentPage("store")}
            onCheckout={handleCheckout}
          />
        ) : (
          <StorePage onSelectProduct={handleSelectProduct} />
        );
      case "checkout":
        return checkoutData ? (
          <CheckoutPage
            checkoutData={checkoutData}
            onBack={() => setCurrentPage("product")}
            onSuccess={() => {
              setCurrentPage("dashboard");
              setCheckoutData(null);
            }}
          />
        ) : (
          <StorePage onSelectProduct={handleSelectProduct} />
        );
      case "dashboard":
        return (
          <DashboardPage onNavigateStore={() => setCurrentPage("store")} />
        );
      case "admin":
        return isAdmin ? (
          <AdminPage />
        ) : (
          <StorePage onSelectProduct={handleSelectProduct} />
        );
      default:
        return <StorePage onSelectProduct={handleSelectProduct} />;
    }
  }

  // Unauthenticated: show landing page with store browse
  if (!isAuthenticated) {
    // If on store/product page unauthenticated, show store
    if (currentPage === "store" || currentPage === "product") {
      return (
        <>
          <div className="min-h-screen mesh-bg">
            {currentPage === "store" ? (
              <div className="w-full max-w-phone mx-auto">
                <StorePage onSelectProduct={handleSelectProduct} />
              </div>
            ) : selectedProductId ? (
              <div className="w-full max-w-phone mx-auto">
                <ProductDetailPage
                  productId={selectedProductId}
                  onBack={() => setCurrentPage("store")}
                  onCheckout={handleCheckout}
                />
              </div>
            ) : (
              <div className="w-full max-w-phone mx-auto">
                <StorePage onSelectProduct={handleSelectProduct} />
              </div>
            )}
          </div>
          <Toaster richColors position="top-center" />
        </>
      );
    }

    return (
      <>
        <LandingPage onBrowseStore={() => setCurrentPage("store")} />
        <Toaster richColors position="top-center" />
      </>
    );
  }

  // Authenticated: app shell
  return (
    <>
      <AppShell currentPage={currentPage} onNavigate={handleNavigate}>
        {renderPage()}
      </AppShell>
      <Toaster richColors position="top-center" />
    </>
  );
}
