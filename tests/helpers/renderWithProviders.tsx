import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { RenderOptions } from "@testing-library/react";
import { render } from "@testing-library/react";
import { NuqsAdapter } from "nuqs/adapters/react";
import type { ReactNode } from "react";

export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

export const renderWithRouter = (ui: ReactNode, options?: RenderOptions) => {
  return render(<NuqsAdapter>{ui}</NuqsAdapter>, options);
};

export const renderWithProviders = (ui: ReactNode, options?: RenderOptions) => {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <NuqsAdapter>{ui}</NuqsAdapter>
    </QueryClientProvider>,
    options,
  );
};
