import { lazy, Suspense, useEffect } from "react";
import { Link, Routes, Route, useLocation, useNavigationType } from "react-router-dom";
import { AuthProvider } from "@/contexts/auth-context";
import { ProtectedRoute } from "@/components/protected-route";
import Header from "./sections/header";
import Footer from "./sections/footer";
import Home from "./pages/Home";
import Blog from "./pages/Blog";
import ProjectsPage from "./pages/Projects";
import "./App.css";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";

const BlogPost = lazy(() => import("./pages/BlogPost"));
const Game = lazy(() => import("./pages/Game"));
const Login = lazy(() => import("./pages/Login"));
const Gallery = lazy(() => import("./pages/Gallery"));
const DashboardLayout = lazy(() => import("./pages/dashboard/DashboardLayout"));
const DashboardHome = lazy(() => import("./pages/dashboard/DashboardHome"));
const ProfileEditor = lazy(() => import("./pages/dashboard/sections/ProfileEditor"));
const TechStackManager = lazy(() => import("./pages/dashboard/sections/TechStackManager"));
const ProjectsManager = lazy(() => import("./pages/dashboard/sections/ProjectsManager"));
const ExperienceManager = lazy(() => import("./pages/dashboard/sections/ExperienceManager"));
const SocialsManager = lazy(() => import("./pages/dashboard/sections/SocialsManager"));
const BlogList = lazy(() => import("./pages/dashboard/blogs/BlogList"));
const BlogEditor = lazy(() => import("./pages/dashboard/blogs/BlogEditor"));
const GalleryManager = lazy(() => import("./pages/dashboard/gallery/GalleryManager"));
const InquiriesManager = lazy(() => import("./pages/dashboard/InquiriesManager"));

function ScrollToTop() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    // Leave back/forward to the browser's own scroll restoration.
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return null;
}

function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <h1 className="text-lg font-bold mb-4">Page not found</h1>
      <Link to="/" className="text-sm text-gray-500 hover:text-foreground">
        Back to home
      </Link>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <TooltipProvider>
        <AuthProvider>
          <ScrollToTop />
          <div className="flex flex-col lg:flex min-h-screen">
            <Header />
            <main className="flex-1 min-w-0 px-4 pt-6 pb-16 lg:ml-56 lg:pt-12 lg:px-8">
              <div className="mx-auto max-w-[42rem]">
                <Suspense fallback={<div className="min-h-[60vh]" />}>
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/projects" element={<ProjectsPage />} />
                    <Route path="/blog" element={<Blog />} />
                    <Route path="/blog/:slug" element={<BlogPost />} />
                    <Route path="/game" element={<Game />} />
                    <Route path="/gallery" element={<Gallery />} />
                    <Route path="/login" element={<Login />} />
                    <Route
                      path="/dashboard"
                      element={
                        <ProtectedRoute>
                          <DashboardLayout />
                        </ProtectedRoute>
                      }
                    >
                      <Route index element={<DashboardHome />} />
                      <Route path="profile" element={<ProfileEditor />} />
                      <Route path="tech-stack" element={<TechStackManager />} />
                      <Route path="projects" element={<ProjectsManager />} />
                      <Route path="experience" element={<ExperienceManager />} />
                      <Route path="socials" element={<SocialsManager />} />
                      <Route path="blogs" element={<BlogList />} />
                      <Route path="blogs/:id" element={<BlogEditor />} />
                      <Route path="gallery" element={<GalleryManager />} />
                      <Route path="inquiries" element={<InquiriesManager />} />
                    </Route>
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
                <Footer />
              </div>
            </main>
            <Toaster />
          </div>
        </AuthProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}

export default App;
