import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { useEffect } from "react";
import { toast } from "sonner";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { loginErrorMessage } from "./const";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/shop" component={Home} />
      <Route path="/categories" component={Home} />
      <Route path="/product/:id" component={Home} />
      <Route path="/wishlist" component={Home} />
      <Route path="/cart" component={Home} />
      <Route path="/checkout" component={Home} />
      <Route path="/order-confirmation" component={Home} />
      <Route path="/login" component={Home} />
      <Route path="/account" component={Home} />
      <Route path="/orders" component={Home} />
      <Route path="/admin" component={Home} />
      <Route path="/contact" component={Home} />
      <Route path="/about" component={Home} />
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  useEffect(() => {
    const message = loginErrorMessage();
    if (message) toast.error(message);
  }, []);
  return <ErrorBoundary><ThemeProvider defaultTheme="light"><TooltipProvider><Toaster /><Router /></TooltipProvider></ThemeProvider></ErrorBoundary>;
}
export default App;
