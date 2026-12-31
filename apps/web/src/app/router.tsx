import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { BrowseRoute } from './routes/browse';
import { LocationsRoute } from './routes/locations';
import { RootLayout } from './routes/root-layout';
import { SearchRoute } from './routes/search';

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <BrowseRoute /> },
      { path: 'locations', element: <LocationsRoute /> },
      { path: 'search', element: <SearchRoute /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
