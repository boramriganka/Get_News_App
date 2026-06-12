import React from "react";
import { Routes, Route, Navigate, useParams, useLocation } from "react-router-dom";

// Blog (primary site)
import BlogHome from "./components/blog/BlogHome";
import BlogPost from "./components/blog/BlogPost";
import TagPage from "./components/blog/TagPage";
import About from "./components/blog/About";

// Tech Radar (semi-automated signal engine under /radar)
import RadarHome from "./components/radar/RadarHome";
import RadarPostPage from "./components/radar/RadarPostPage";
import DigestPage from "./components/radar/DigestPage";
import QueuePage from "./components/radar/QueuePage";

// News section (self-contained feature under /news)
import NewsLayout from "./components/NewsLayout";
import Main from "./components/main";
import Tech from "./components/tech";
import ArticleDetail from "./components/ArticleDetail";
import CategoryNews from "./components/CategoryNews";
import SearchResults from "./components/SearchResults";
import SavedArticles from "./components/SavedArticles";
import ReadQueuePage from "./components/ReadQueuePage";

// Redirect helpers so pre-conversion bookmarks and deep links keep working.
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
        {/* Tech Radar — the Journal home */}
        <Route path="/" element={<RadarHome />} />
        <Route path="/radar" element={<Navigate to="/" replace />} />
        <Route path="/radar/post/:id" element={<RadarPostPage />} />
        <Route path="/radar/digest/:period" element={<DigestPage />} />
        <Route path="/radar/queue" element={<QueuePage />} />

        {/* Personal blog — secondary, linked from the menu and footer */}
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
            <Route path="article/:id" element={<ArticleDetail />} />
        </Route>

        {/* Legacy news routes */}
        <Route path="/tech" element={<Navigate to="/news/tech" replace />} />
        <Route path="/category/:id" element={<LegacyCategoryRedirect />} />
        <Route path="/search" element={<LegacySearchRedirect />} />
        <Route path="/saved" element={<Navigate to="/news/saved" replace />} />
        <Route path="/queue" element={<Navigate to="/news/queue" replace />} />
        <Route path="/article/:id" element={<LegacyArticleRedirect />} />
    </Routes>
)

export default AppRoutes;
