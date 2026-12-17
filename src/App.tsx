import { lazy, Suspense, useEffect, useState } from "react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Services from "./components/Services";
import { About, Engagement, FAQ, Industries, Process, Technology, WhyUs } from "./components/Sections";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import Footer, { CtaBand } from "./components/Footer";
import FloatingActions from "./components/FloatingActions";
import JsonLd from "./components/JsonLd";

const AdminDashboard = lazy(() => import("./admin/AdminDashboard"));
const isAdminRoute = () => window.location.hash === "#admin" || window.location.pathname === "/admin";

export default function App() {
  const [admin, setAdmin] = useState(isAdminRoute);
  useEffect(() => {
    const sync = () => setAdmin(isAdminRoute());
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  if (admin) {
    return (
      <Suspense fallback={<div className="admin-login-page">Loading admin…</div>}>
        <AdminDashboard />
      </Suspense>
    );
  }

  return (
    <>
      <a className="skip-link" href="#main">Skip to main content</a>
      <Header />
      <main id="main">
        <Hero />
        <Services />
        <WhyUs />
        <Projects />
        <CtaBand />
        <Technology />
        <Industries />
        <Process />
        <Engagement />
        <About />
        <FAQ />
        <Contact />
      </main>
      <Footer />
      <FloatingActions />
      <JsonLd />
    </>
  );
}
