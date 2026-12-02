import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import AuthContainer from "./containers/authContainer";

import "./styles/theme.css";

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
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <AuthContainer />
    <ReactQueryDevtools initialIsOpen={false} />
  </QueryClientProvider>,
);
