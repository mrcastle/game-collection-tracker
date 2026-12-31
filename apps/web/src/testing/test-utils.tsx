import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';

interface RenderOptions {
  /** The URL to start at. */
  route?: string;
  /** The route pattern the component renders under, so it can read URL params. */
  path?: string;
}

/** Renders a component with a fresh query client and an in-memory router. */
export function renderWithProviders(
  ui: ReactElement,
  { route = '/', path = '/' }: RenderOptions = {},
) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path={path} element={ui} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

/**
 * Answers `fetch` calls with the JSON body for the request path, for example
 * `/api/games/test-game`. A path with no body answers 404.
 */
export function mockFetchRoutes(bodies: Record<string, unknown>) {
  return (input: RequestInfo | URL) => {
    const url = new URL(input instanceof Request ? input.url : String(input), 'http://test');
    const key = `${url.pathname}${url.search}`;
    return Promise.resolve(
      key in bodies
        ? new Response(JSON.stringify(bodies[key]), { status: 200 })
        : new Response(JSON.stringify({ message: 'Not found' }), { status: 404 }),
    );
  };
}
