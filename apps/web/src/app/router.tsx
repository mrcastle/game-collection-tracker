import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { BrowseRoute } from './routes/browse';
import { GameLayout } from './routes/game-layout';
import { GamesRoute } from './routes/games';
import { LocationsRoute } from './routes/locations';
import { NotFoundRoute } from './routes/not-found';
import { SearchRoute } from './routes/search';

const router = createBrowserRouter([
  { path: '/', element: <GamesRoute /> },
  {
    path: '/games/:gameSlug',
    element: <GameLayout />,
    children: [
      { index: true, element: <BrowseRoute /> },
      { path: 'locations', element: <LocationsRoute /> },
      { path: 'search', element: <SearchRoute /> },
    ],
  },
  { path: '*', element: <NotFoundRoute /> },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
