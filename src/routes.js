import React from "react";
import { Routes, Route, Navigate, useParams, useLocation } from "react-router-dom";

// Explainer platform (public homepage)
import ExplainHome from "./components/explainers/ExplainHome";
import ExplainerPage from "./components/explainers/ExplainerPage";
import AllExplainers from "./components/explainers/AllExplainers";
import TopicPage from "./components/explainers/TopicPage";

// Tech Radar (internal studio, unlinked from main nav)
import RadarHome from "./components/radar/RadarHome";
import RadarPostPage from "./components/radar/RadarPostPage";
import DigestPage from "./components/radar/DigestPage";
import QueuePage from "./components/radar/QueuePage";

// Personal blog
import BlogHome from "./components/blog/BlogHome";
import BlogPost from "./components/blog/BlogPost";
import TagPage from "./components/blog/TagPage";
import About from "./components/blog/About";

// Library section (PRD §9)
import LibrarySaved from "./components/library/LibrarySaved";
import LibraryReadLater from "./components/library/LibraryReadLater";
import LibraryHistory from "./components/library/LibraryHistory";
import LibraryNotes from "./components/library/LibraryNotes";

// News section
import NewsLayout from "./components/NewsLayout";
import Main from "./components/main";
import Tech from "./components/tech";
import ArticleDetail from "./components/ArticleDetail";
import CategoryNews from "./components/CategoryNews";
import SearchResults from "./components/SearchResults";
import SavedArticles from "./components/SavedArticles";
import ReadQueuePage from "./components/ReadQueuePage";
import MuteSettingsPage from "./components/news/MuteSettingsPage";
import HistoryPage from "./components/news/HistoryPage";
import NotesPage from "./components/news/NotesPage";
import ImportPage from "./components/news/ImportPage";

const LegacyCategoryRedirect = () => {
  const { id } = useParams();
  return <Navigate to={`/news/category/${id}`} replace />;
};

const LegacyArticleRedirect = () => {
  const { id } = useParams();
  const location = useLocation();
  return <Navigate to={`/news/article/${id}`} state={location.state} replace />;
};

const LegacySearchRedirect = () => {
  const location = useLocation();
  return <Navigate to={`/news/search${location.search}`} replace />;
};

const AppRoutes = () => (
  <Routes>
    {/* Explainer platform — the Journal homepage */}
    <Route path="/" element={<ExplainHome />} />
    <Route path="/explained" element={<AllExplainers />} />
    <Route path="/explained/:slug" element={<ExplainerPage />} />
    <Route path="/topic/:categoryId" element={<TopicPage />} />

    {/* Tech Radar studio — internal, unlinked from main navigation */}
    <Route path="/studio" element={<RadarHome />} />
    <Route path="/studio/post/:id" element={<RadarPostPage />} />
    <Route path="/studio/digest/:period" element={<DigestPage />} />
    <Route path="/studio/queue" element={<QueuePage />} />
    {/* Legacy radar URLs redirect to studio */}
    <Route path="/radar" element={<Navigate to="/studio" replace />} />
    <Route path="/radar/post/:id" element={<Navigate to="/studio" replace />} />
    <Route path="/radar/digest/:period" element={<Navigate to="/studio" replace />} />
    <Route path="/radar/queue" element={<Navigate to="/studio/queue" replace />} />

    {/* Personal blog */}
    <Route path="/blog" element={<BlogHome />} />
    <Route path="/blog/tag/:tag" element={<TagPage />} />
    <Route path="/blog/:slug" element={<BlogPost />} />
    <Route path="/about" element={<About />} />

    {/* News reader section */}
    <Route path="/news" element={<NewsLayout />}>
      <Route index element={<Main />} />
      <Route path="tech" element={<Tech />} />
      <Route path="category/:id" element={<CategoryNews />} />
      <Route path="search" element={<SearchResults />} />
      <Route path="saved" element={<SavedArticles />} />
      <Route path="queue" element={<ReadQueuePage />} />
      <Route path="settings" element={<MuteSettingsPage />} />
      <Route path="history" element={<HistoryPage />} />
      <Route path="notes" element={<NotesPage />} />
      <Route path="import" element={<ImportPage />} />
      <Route path="article/:id" element={<ArticleDetail />} />
    </Route>

    {/* Library (PRD §9) — noindex, nofollow routes */}
    <Route path="/library/saved" element={<LibrarySaved />} />
    <Route path="/library/read-later" element={<LibraryReadLater />} />
    <Route path="/library/history" element={<LibraryHistory />} />
    <Route path="/library/notes" element={<LibraryNotes />} />
    {/* Redirect legacy news/saved etc. to library equivalents */}
    <Route path="/news/saved" element={<Navigate to="/library/saved" replace />} />

    {/* Legacy news routes */}
    <Route path="/tech" element={<Navigate to="/news/tech" replace />} />
    <Route path="/category/:id" element={<LegacyCategoryRedirect />} />
    <Route path="/search" element={<LegacySearchRedirect />} />
    <Route path="/saved" element={<Navigate to="/news/saved" replace />} />
    <Route path="/queue" element={<Navigate to="/news/queue" replace />} />
    <Route path="/article/:id" element={<LegacyArticleRedirect />} />
  </Routes>
);

export default AppRoutes;
