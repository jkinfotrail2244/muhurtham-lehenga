import {
  lazy,
  Suspense,
  useEffect,
} from "react";

import {
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

/* =========================================================
   COMMON COMPONENTS
========================================================= */

import LoadingScreen from "./components/common/LoadingScreen";

/* =========================================================
   PUBLIC PAGES
========================================================= */

import HomePage from "./pages/HomePage";

import LehengasPage from "./pages/LehengasPage";
import SareesPage from "./pages/SareesPage";
import SherwanisPage from "./pages/SherwanisPage";
import AnarkalisPage from "./pages/AnarkalisPage";
import JewelleryPage from "./pages/JewelleryPage";

/* =========================================================
   COLLECTION PAGES
========================================================= */

import CollectionsPage, {
  CollectionDetailLayout,
} from "./pages/CollectionsPage";

import CollectionDetailPage from "./pages/CollectionDetailPage";

/* =========================================================
   OTHER PUBLIC PAGES
========================================================= */

import OurStoryPage from "./pages/OurStoryPage";
import ShowroomPage from "./pages/ShowroomPage";
import ContactPage from "./pages/ContactPage";
import AppointmentPage from "./pages/AppointmentPage";
import NotFoundPage from "./pages/NotFoundPage";

/* =========================================================
   SHARED WEBSITE COMPONENTS
========================================================= */

import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import AnnouncementTicker from "./components/layout/AnnouncementTicker";
import LanguageSync from "./components/navigation/LanguageSync";

/* =========================================================
   ADMIN LAZY LOADING
========================================================= */

const AdminAccess = lazy(
  () => import("./admin/AdminAccess"),
);

/* =========================================================
   SCROLL MANAGEMENT

   Scroll to the top when changing pages.

   Preserve anchor navigation.

   Category filters and sorting do not trigger
   unnecessary page scrolling.
========================================================= */

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    if (hash) {
      let anchorId = hash.slice(1);

      try {
        anchorId = decodeURIComponent(anchorId);
      } catch {
        // Preserve the original anchor if decoding fails.
      }

      const element =
        document.getElementById(anchorId);

      if (element) {
        element.scrollIntoView({
          behavior: "auto",
          block: "start",
        });

        return;
      }
    }

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });
  }, [pathname, hash]);

  return null;
}

/* =========================================================
   LEGACY LANGUAGE REDIRECT

   Website uses English only.

   Previous language URLs redirect to their
   corresponding English pages.
========================================================= */

function EnglishRedirect() {
  const location = useLocation();

  const pathParts = location.pathname
    .split("/")
    .filter(Boolean);

  const remainingPath = pathParts
    .slice(1)
    .join("/");

  const englishPath = remainingPath
    ? `/en/${remainingPath}`
    : "/en";

  return (
    <Navigate
      to={{
        pathname: englishPath,
        search: location.search,
        hash: location.hash,
      }}
      replace
    />
  );
}

/* =========================================================
   LEGACY COLLECTION REDIRECT

   Preserves query parameters and section anchors.
========================================================= */

function CollectionRedirect({
  to,
}: {
  to: string;
}) {
  const { search, hash } = useLocation();

  return (
    <Navigate
      to={{
        pathname: to,
        search,
        hash,
      }}
      replace
    />
  );
}

/* =========================================================
   APPLICATION CONTENT
========================================================= */

function AppContent() {
  const location = useLocation();

  const pathname =
    location.pathname.toLowerCase();

  /* =======================================================
     ROUTE IDENTIFICATION
  ======================================================= */

  const isAdminRoute =
    pathname === "/admin" ||
    pathname.startsWith("/admin/");

  const isEnglishRoute =
    pathname === "/en" ||
    pathname.startsWith("/en/");

  return (
    <>
      {/* =================================================
          GLOBAL SCROLL MANAGEMENT
      ================================================= */}

      <ScrollToTop />

      {/* =================================================
          PUBLIC WEBSITE HEADER

          Completely hidden inside admin routes.
      ================================================= */}

      {!isAdminRoute && (
        <>
          <LoadingScreen />

          {isEnglishRoute && <LanguageSync />}

          <Header />

          <AnnouncementTicker />
        </>
      )}

      {/* =================================================
          APPLICATION ROUTES
      ================================================= */}

      <Routes>
        {/* ===============================================
            ADMIN DASHBOARD
        =============================================== */}

        <Route
          path="/admin/*"
          element={
            <Suspense
              fallback={
                <div
                  role="status"
                  className="
                    flex min-h-screen
                    items-center justify-center
                    bg-[#F5EFE3]
                    px-6 text-sm
                    text-[#28190F]
                  "
                >
                  Loading admin workspace…
                </div>
              }
            >
              <AdminAccess />
            </Suspense>
          }
        />

        {/* ===============================================
            DEFAULT WEBSITE REDIRECT
        =============================================== */}

        <Route
          path="/"
          element={<EnglishRedirect />}
        />

        {/* ===============================================
            LEGACY LANGUAGE URLS
        =============================================== */}

        <Route
          path="/fr/*"
          element={<EnglishRedirect />}
        />

        <Route
          path="/de/*"
          element={<EnglishRedirect />}
        />

        <Route
          path="/it/*"
          element={<EnglishRedirect />}
        />

        <Route
          path="/ta/*"
          element={<EnglishRedirect />}
        />

        {/* ===============================================
            ENGLISH WEBSITE
        =============================================== */}

        <Route path="/en">
          {/* =============================================
              HOME PAGE
          ============================================= */}

          <Route
            index
            element={<HomePage />}
          />

          {/* =============================================
              MAIN COLLECTIONS PAGE
          ============================================= */}

          <Route
            path="collections"
            element={<CollectionsPage />}
          />

          {/* =============================================
              SHARED COLLECTION LISTING LAYOUT

              Used only for collection listing pages.

              Provides:
              - Back to Collections navigation
              - Existing collection theme
              - Collection breadcrumb

              Individual product detail pages are
              outside this layout to avoid duplication.
          ============================================= */}

          <Route element={<CollectionDetailLayout />}>
            {/* ===========================================
                LEHENGAS COLLECTION
            =========================================== */}

            <Route
              path="lehengas"
              element={<LehengasPage />}
            />

            <Route
              path="lehengas/bridal"
              element={<LehengasPage />}
            />

            <Route
              path="lehengas/occasion"
              element={<LehengasPage />}
            />

            {/* ===========================================
                SAREES COLLECTION
            =========================================== */}

            <Route
              path="sarees"
              element={<SareesPage />}
            />

            <Route
              path="sarees/bridal"
              element={<SareesPage />}
            />

            <Route
              path="sarees/occasion"
              element={<SareesPage />}
            />

            {/* ===========================================
                SHERWANIS COLLECTION
            =========================================== */}

            <Route
              path="sherwanis"
              element={<SherwanisPage />}
            />

            <Route
              path="sherwanis/groom"
              element={<SherwanisPage />}
            />

            <Route
              path="sherwanis/occasion"
              element={<SherwanisPage />}
            />

            {/* ===========================================
                ANARKALI COLLECTION
            =========================================== */}

            <Route
              path="anarkalis"
              element={<AnarkalisPage />}
            />

            {/* ===========================================
                JEWELLERY COLLECTION
            =========================================== */}

            <Route
              path="jewellery"
              element={<JewelleryPage />}
            />
          </Route>

          {/* =============================================
              INDIVIDUAL PRODUCT DETAIL PAGES

              These routes use CollectionDetailPage.

              Each product detail page has its own
              back navigation and collection theme.
          ============================================= */}

          {/* Lehenga product details */}

          <Route
            path="lehengas/:slug"
            element={<CollectionDetailPage />}
          />

          {/* Saree product details */}

          <Route
            path="sarees/:slug"
            element={<CollectionDetailPage />}
          />

          {/* Sherwani product details */}

          <Route
            path="sherwanis/:slug"
            element={<CollectionDetailPage />}
          />

          {/* Anarkali product details */}

          <Route
            path="anarkalis/:slug"
            element={<CollectionDetailPage />}
          />

          {/* Jewellery product details */}

          <Route
            path="jewellery/:slug"
            element={<CollectionDetailPage />}
          />

          {/* =============================================
              LEGACY COLLECTION REDIRECTS
          ============================================= */}

          <Route
            path="collections/lehengas"
            element={
              <CollectionRedirect to="/en/lehengas" />
            }
          />

          <Route
            path="collections/sarees"
            element={
              <CollectionRedirect to="/en/sarees" />
            }
          />

          <Route
            path="collections/sherwanis"
            element={
              <CollectionRedirect to="/en/sherwanis" />
            }
          />

          <Route
            path="collections/anarkalis"
            element={
              <CollectionRedirect to="/en/anarkalis" />
            }
          />

          <Route
            path="collections/anarkali"
            element={
              <CollectionRedirect to="/en/anarkalis" />
            }
          />

          <Route
            path="collections/jewellery"
            element={
              <CollectionRedirect to="/en/jewellery" />
            }
          />

          {/* =============================================
              LEGACY ALTERNATIVE URLS
          ============================================= */}

          <Route
            path="anarkali"
            element={
              <CollectionRedirect to="/en/anarkalis" />
            }
          />

          <Route
            path="jewelry"
            element={
              <CollectionRedirect to="/en/jewellery" />
            }
          />

          {/* =============================================
              FALLBACK COLLECTION DETAIL ROUTE
          ============================================= */}

          <Route
            path="collections/:slug"
            element={<CollectionDetailPage />}
          />

          {/* =============================================
              OUR STORY PAGE
          ============================================= */}

          <Route
            path="our-story"
            element={<OurStoryPage />}
          />

          {/* =============================================
              SHOWROOM PAGE
          ============================================= */}

          <Route
            path="showroom"
            element={<ShowroomPage />}
          />

          {/* =============================================
              CONTACT AND LOCATION PAGE
          ============================================= */}

          <Route
            path="contact"
            element={<ContactPage />}
          />

          {/* =============================================
              APPOINTMENT PAGE
          ============================================= */}

          <Route
            path="appointment"
            element={<AppointmentPage />}
          />

          {/* =============================================
              ENGLISH NOT FOUND PAGE
          ============================================= */}

          <Route
            path="*"
            element={<NotFoundPage />}
          />
        </Route>

        {/* ===============================================
            GLOBAL NOT FOUND PAGE
        =============================================== */}

        <Route
          path="*"
          element={<NotFoundPage />}
        />
      </Routes>

      {/* =================================================
          GLOBAL WEBSITE FOOTER

          Displayed once on every public page.
          Hidden completely inside the admin dashboard.
      ================================================= */}

      {!isAdminRoute && <Footer />}
    </>
  );
}

/* =========================================================
   ROOT APPLICATION
========================================================= */

export default function App() {
  return <AppContent />;
}