import { createHashRouter, RouterProvider } from "react-router-dom";
import Layout from "./pages/Layout";
import Home from "./pages/Home";
import ProfileLayout from "./pages/profile/ProfileLayout";
import ProfileLanding from "./pages/profile/ProfileLanding";
import ProfileVotes from "./pages/profile/ProfileVotes";
import ProfileDashboard from "./pages/profile/ProfileDashboard";
import ProfileConfig from "./pages/profile/ProfileConfig";
import EventDetail from "./pages/EventDetail";
import CategoryDetail from "./pages/CategoryDetail";
import "./App.css";

const router = createHashRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "/profile",
        element: <ProfileLayout />,
        children: [
          { index: true, element: <ProfileLanding /> },
          { path: "votes", element: <ProfileVotes /> },
          { path: "dashboard", element: <ProfileDashboard /> },
          { path: "config", element: <ProfileConfig /> },
        ],
      },
      {
        path: "/eventos/:id",
        element: <EventDetail />,
      },
      {
        path: "/eventos/:eventId/categorias/:categoryId",
        element: <CategoryDetail />,
      },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
