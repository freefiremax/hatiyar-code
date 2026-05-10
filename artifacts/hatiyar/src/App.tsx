import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Navbar } from "@/components/Navbar";
import { Chatbot } from "@/components/Chatbot";
import { HomePage } from "@/pages/home";
import { ToolDetailPage } from "@/pages/tool-detail";
import { SearchPage } from "@/pages/search";
import { SubmitPage } from "@/pages/submit";
import { CategoriesPage } from "@/pages/categories";
import { DigestPage } from "@/pages/digest";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2,
      retry: 1,
    },
  },
});

function Router() {
  return (
    <>
      <Navbar />
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/tool/:slug" component={ToolDetailPage} />
        <Route path="/search" component={SearchPage} />
        <Route path="/submit" component={SubmitPage} />
        <Route path="/categories" component={CategoriesPage} />
        <Route path="/digest" component={DigestPage} />
        <Route component={NotFound} />
      </Switch>
      <Chatbot />
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
