import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./app";
import "./styles/theme.css";

import { Navigate, Route, Routes } from "react-router";
import AuthContainer from "./containers/authContainer";
import UserLoggedInContainer from "./containers/userLoggedInContainer";
import Login from "./pages/login";

const queryClient = new QueryClient({
  //react query's cache, holding all server data the app has fetched
  //manages server data
  defaultOptions: {
    queries: {
      staleTime: 30_000, // data counts as "fresh" for 30s, stale afterwards
      refetchOnWindowFocus: false, // optional: stops refetch when you alt-tab back
      //data isn't refetched when the window regains focus.
    },
  },
});

//create root dom object, with the main component app
//QueryClientProvider gives every component access to the query cache
//BrowserRouter keeps the page url in sync with what the app shows
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
    <ReactQueryDevtools initialIsOpen={false} />
  </QueryClientProvider>,
);
