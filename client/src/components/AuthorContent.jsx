import React, { useState, useEffect } from "react";
import { FaSearch } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { NavLink, useNavigate } from "react-router-dom";
import api from "../api/api";

const AuthorContent = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [activeFilter, setActiveFilter] = useState("all"); // Track active sidebar filter
  const [stats, setStats] = useState({
    totalPosts: 0,
    published: 0,
    drafts: 0,
    totalViews: 0,
  });
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchPosts();
      fetchCategories();
    }
  }, [user]);

  const stripHTML = (html) => {
    if (!html) return "";
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
  };

  const fetchCategories = async () => {
    try {
      const response = await api.get("/categories");
      setCategories(response.data);
    } catch (err) {
      console.error("Error fetching categories:", err);
    }
  };

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const response = await api.get("/posts");

      // Filter posts by current user ID
      const userPosts = response.data.items.filter(
        (post) => post.author._id === user.id
      );

      setPosts(userPosts);
      setFilteredPosts(userPosts);

      // Calculate stats
      const totalPosts = userPosts.length;
      const published = userPosts.filter(
        (post) => post.status === "published"
      ).length;
      const drafts = userPosts.filter((post) => post.status === "draft").length;
      const totalViews = userPosts.reduce(
        (sum, post) => sum + (post.views || 0),
        0
      );

      setStats({
        totalPosts,
        published,
        drafts,
        totalViews,
      });

      setError(null);
    } catch (err) {
      console.error("Error fetching posts:", err);
      setError("Failed to load posts. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    applyFilters(term, selectedCategory, activeFilter);
  };

  const handleEdit = (postId) => {
    navigate(`/edit-post/${postId}`);
  };

  const handleCategoryChange = (e) => {
    const category = e.target.value;
    setSelectedCategory(category);
    applyFilters(searchTerm, category, activeFilter);
  };

  const handleSidebarFilter = (filterType) => {
    setActiveFilter(filterType);
    applyFilters(searchTerm, selectedCategory, filterType);
  };

  const applyFilters = (searchTerm, categoryId, filterType) => {
    let filtered = posts;

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (post) =>
          post.title.toLowerCase().includes(searchTerm) ||
          (post.excerpt && post.excerpt.toLowerCase().includes(searchTerm)) ||
          (post.tags &&
            post.tags.some(
              (tag) =>
                typeof tag === "string" &&
                tag.toLowerCase().includes(searchTerm)
            ))
      );
    }

    // Apply category filter
    if (categoryId !== "all") {
      filtered = filtered.filter((post) =>
        post.categories.some((cat) => cat._id === categoryId)
      );
    }

    // Apply sidebar filter
    switch (filterType) {
      case "published":
        filtered = filtered.filter((post) => post.status === "published");
        break;
      case "drafts":
        filtered = filtered.filter((post) => post.status === "draft");
        break;
      case "recent":
        // Show posts from the last 7 days
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        filtered = filtered.filter(
          (post) => new Date(post.createdAt) > oneWeekAgo
        );
        break;
      case "all":
      default:
        // No additional filtering needed for "all"
        break;
    }

    setFilteredPosts(filtered);
  };

  if (loading) {
    return (
      <>
        <aside className="w-full md:w-64 bg-white p-4 border-r">
          {/* Quick Stats Skeleton */}
          <div>
            <h2 className="text-primary font-medium text-lg mb-4">
              Quick Stats
            </h2>
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 bg-[#F9FAFB] rounded-lg"
                >
                  <div className="flex flex-col">
                    <div className="h-6 w-8 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-4 w-16 bg-gray-200 rounded animate-pulse mt-1"></div>
                  </div>
                  <div className="w-10 h-10 bg-gray-200 rounded-full animate-pulse"></div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1 p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <div>
              <div className="h-7 w-40 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-4 w-60 bg-gray-200 rounded animate-pulse mt-1"></div>
            </div>
          </div>

          {/* Post Card Skeleton */}
          <div className="bg-white p-4 rounded-xl border border-[#E5E7EB] flex flex-col lg:flex-row lg:items-start">
            <div className="w-20 h-20 bg-gray-200 rounded animate-pulse mr-4"></div>
            <div className="flex-1 space-y-2">
              <div className="h-6 w-80 bg-gray-200 rounded animate-pulse"></div>
              <div className="h-4 w-full bg-gray-200 rounded animate-pulse"></div>
              <div className="h-4 w-64 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <aside className="w-full md:w-64 bg-white p-4 border-r">
          {/* Quick Stats */}
          <div>
            <h2 className="text-primary font-medium text-lg mb-4">
              Quick Stats
            </h2>
            <div className="space-y-3">
              {[
                {
                  icon: "assets/icons/posts-icon.svg",
                  label: "Total Posts",
                  count: 0,
                  color: "#98CF98",
                },
                {
                  icon: "assets/icons/published-icon.svg",
                  label: "Published",
                  count: 0,
                  color: "#DCFCE7",
                },
                {
                  icon: "assets/icons/draft-icon.svg",
                  label: "Drafts",
                  count: 0,
                  color: "#FEF9C3",
                },
                {
                  icon: "assets/icons/show-icon.svg",
                  label: "Total Views",
                  count: 0,
                  color: "#DBEAFE",
                },
              ].map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 bg-[#F9FAFB] rounded-lg"
                >
                  <div className="flex flex-col">
                    <span className="text-primary text-2xl font-medium">
                      {item.count}
                    </span>
                    <span className="text-[#4B5563] text-xs">{item.label}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div
                      className="w-10 h-10 flex items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: item.color }}
                    >
                      <img src={item.icon} alt="" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <main className="flex-1 p-6">
          <div className="text-center text-red-600 py-8">
            <p>{error}</p>
            <button
              onClick={fetchPosts}
              className="mt-4 px-6 py-2 bg-primary text-white rounded-md hover:bg-green-800 transition"
            >
              Try Again
            </button>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <aside className="w-full md:w-64 bg-white p-4 border-r">
        {/* Quick Stats */}
        <div>
          <h2 className="text-primary font-medium text-lg mb-4">Quick Stats</h2>
          <div className="space-y-3">
            {[
              {
                icon: "assets/icons/posts-icon.svg",
                label: "Total Posts",
                count: stats.totalPosts,
                color: "#98CF98",
              },
              {
                icon: "assets/icons/published-icon.svg",
                label: "Published",
                count: stats.published,
                color: "#DCFCE7",
              },
              {
                icon: "assets/icons/draft-icon.svg",
                label: "Drafts",
                count: stats.drafts,
                color: "#FEF9C3",
              },
              {
                icon: "assets/icons/show-icon.svg",
                label: "Total Views",
                count: stats.totalViews,
                color: "#DBEAFE",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="flex items-center justify-between p-3 bg-[#F9FAFB] rounded-lg"
              >
                <div className="flex flex-col">
                  <span className="text-primary text-2xl font-medium">
                    {item.count}
                  </span>
                  <span className="text-[#4B5563] text-xs">{item.label}</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div
                    className="w-10 h-10 flex items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: item.color }}
                  >
                    <img src={item.icon} alt="" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8">
          <h2 className="text-primary font-medium text-lg mb-4">
            Quick Actions
          </h2>
          <div className="space-y-2">
            {[
              { icon: "assets/icons/import-icon.svg", label: "Import Content" },
              { icon: "assets/icons/export-icon.svg", label: "Export Posts" },
              { icon: "assets/icons/bulk-icon.svg", label: "Bulk Actions" },
            ].map((action, i) => (
              <button
                key={i}
                className="w-full flex items-center gap-3 text-sm bg-[#F7FBF7] hover:bg-gray-100 transition p-2 rounded"
              >
                <div className="flex items-center justify-center w-8 h-8 bg-secondary rounded-full">
                  <img
                    src={action.icon}
                    alt=""
                    className="w-4 h-4 object-contain"
                  />
                </div>
                <span className="text-[#374151]">{action.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Filter Posts */}
        <div className="mt-8">
          <h2 className="text-primary font-medium text-lg mb-4">
            Filter Posts
          </h2>
          <div className="space-y-2">
            <button
              onClick={() => handleSidebarFilter("all")}
              className={`w-full text-left text-sm hover:text-green-600 transition p-2 rounded ${
                activeFilter === "all" ? "text-secondary" : "text-[#4B5563]"
              }`}
            >
              All Posts
            </button>
            <button
              onClick={() => handleSidebarFilter("published")}
              className={`w-full text-left text-sm hover:text-green-600 transition p-2 rounded ${
                activeFilter === "published"
                  ? "text-secondary"
                  : "text-[#4B5563]"
              }`}
            >
              Published Only
            </button>
            <button
              onClick={() => handleSidebarFilter("drafts")}
              className={`w-full text-left text-sm hover:text-green-600 transition p-2 rounded ${
                activeFilter === "drafts" ? "text-secondary" : "text-[#4B5563]"
              }`}
            >
              Drafts Only
            </button>
            <button
              onClick={() => handleSidebarFilter("recent")}
              className={`w-full text-left text-sm hover:text-green-600 transition p-2 rounded ${
                activeFilter === "recent" ? "text-secondary" : "text-[#4B5563]"
              }`}
            >
              Recent Posts
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-6">
        {/* Top Header */}
        <div className="flex flex-col lg:flex-row lg:items-center md:justify-between mb-6">
          <div className="lg:text-left mb-5">
            <h1 className="text-2xl font-medium text-primary">Blog Posts</h1>
            <p className="text-sm text-[#4B5563]">
              Manage your blog content and publications
            </p>
          </div>
          <div className="flex flex-col md:flex-row md:items-center md:space-x-3 space-y-3 md:space-y-0 mt-4 md:mt-0">
            <div className="relative">
              <input
                type="text"
                placeholder="Search posts..."
                value={searchTerm}
                onChange={handleSearch}
                className="pl-10 pr-4 py-2 rounded-lg border border-[#D1D5DB] text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
              />
              <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
            </div>
            <select
              value={selectedCategory}
              onChange={handleCategoryChange}
              className="px-4 py-2 text-sm bg-[#EFEFEF] rounded border border-[#D1D5DB] transition focus:outline-none focus:ring-2 focus:ring-secondary"
              style={{
                width: "150px", // Match button width
                appearance: "menulist", // Show dropdown arrow
              }}
            >
              <option value="all">All Categories</option>
              {categories.map((category) => (
                <option key={category._id} value={category._id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Blog Post Cards */}
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post) => (
            <div
              key={post._id}
              className="bg-white p-4 rounded-xl border border-[#E5E7EB] flex flex-col lg:flex-row lg:items-start mb-4"
            >
              {/* Image - Show only if it's a proper image URL */}
              {post.featuredImage &&
              post.featuredImage.startsWith("/uploads/") ? (
                <img
                  src={`http://localhost:5000${post.featuredImage}`}
                  alt="Post"
                  className="w-20 h-20 rounded object-contain mr-4"
                  onError={(e) => {
                    e.target.src = "assets/images/blog-img.jpg";
                  }}
                />
              ) : (
                <img
                  src="assets/images/blog-img.jpg"
                  alt="Post"
                  className="w-20 h-20 rounded object-cover mr-4"
                />
              )}

              {/* Content */}
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-15">
                  <h2 className="text-primary font-medium text-lg">
                    {post.title}
                  </h2>
                  <span
                    className={`text-xs px-3 py-1 rounded-full mx-0 lg:mx-16 ${
                      post.status === "published"
                        ? "bg-[#10B981] text-white"
                        : "bg-[#FEF3C7] text-[#92400E]"
                    }`}
                  >
                    {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
                  </span>
                </div>
                <p className="text-sm text-[#4B5563]">
                  {stripHTML(post.excerpt) || "No description available..."}
                </p>

                <div className="flex items-center text-xs text-[#6B7280] space-x-4 mt-1">
                  <span>{post.categories[0]?.name || "Uncategorized"}</span>
                  <span>• {new Date(post.createdAt).toLocaleDateString()}</span>
                  <span>• {post.views || 0} views</span>
                </div>
              </div>

              {/* Icons */}
              <div className="space-x-5 mt-4 ms-0 md:mt-0 self-start">
                <NavLink to={`/blog-detail/${post.slug}`}>
                  <button>
                    <img src="assets/icons/view-icon.svg" alt="View" />
                  </button>
                </NavLink>
                <button onClick={() => handleEdit(post._id)}>
                  <img src="assets/icons/edit-icon.svg" alt="Edit" />
                </button>
                <button>
                  <img src="assets/icons/delete-icon.svg" alt="Delete" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500">
            {searchTerm || selectedCategory !== "all" || activeFilter !== "all"
              ? "No posts found matching your filters."
              : "No posts found."}
          </div>
        )}
      </main>
    </>
  );
};

export default AuthorContent;
