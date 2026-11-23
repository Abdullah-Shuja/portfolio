import { Routes, Route } from "react-router-dom";
import useLenis from "./hooks/useLenis";
import Layout from "./components/layout/Layout";
import Home from "./routes/Home";
import Work from "./routes/Work";
import ProjectDetail from "./routes/ProjectDetail";
import About from "./routes/About";
import Contact from "./routes/Contact";
import NotFound from "./routes/NotFound";

export default function App() {
  useLenis();

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/work" element={<Work />} />
        <Route path="/work/:slug" element={<ProjectDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}