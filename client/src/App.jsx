import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Home from "./pages/Home";
import About from "./pages/About";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Categories from "./pages/Categories";
import AdminDashboard from "./pages/AdminDashboard";
import BlogDetail from "./pages/BlogDetail";
import AuthorDashboard from "./pages/AuthorDashboard";
import FeaturedAuthors from "./pages/FeaturedAuthors";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import CreatePost from "./pages/CreatePost";
import UpdatePost from "./pages/UpdatePost";

function App() {
  const router = createBrowserRouter([
    { path: "/", element: <Home /> },
    { path: "/about", element: <About /> },
    { path: "/categories", element: <Categories /> },
    { path: "/authors", element: <FeaturedAuthors /> },
    { path: "/login", element: <Login /> },
    { path: "/signup", element: <Signup /> },
    { path: "/blog-detail/:slug", element: <BlogDetail /> },

    // 🔒 Protected Routes
    {
      path: "/admin",
      element: (
        <ProtectedRoute role="admin">
          <AdminDashboard />
        </ProtectedRoute>
      ),
    },
    {
      path: "/author-dashboard",
      element: (
        <ProtectedRoute role="user">
          <AuthorDashboard />
        </ProtectedRoute>
      ),
    },
    {
      path: "/create-post",
      element: (
        <ProtectedRoute>
          <CreatePost />
        </ProtectedRoute>
      ),
    },
    {
      path: "/edit-post/:postId",
      element: (
        <ProtectedRoute>
          <UpdatePost />
        </ProtectedRoute>
      ),
    },
  ]);

  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}

export default App;
