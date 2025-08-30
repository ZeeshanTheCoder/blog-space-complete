import React, { useState, useEffect } from "react";
import { FaSearch } from "react-icons/fa";
import { FiTrash2 } from "react-icons/fi";
import { NavLink } from "react-router-dom";
import api from "../api/api";

const PostsOverview = () => {
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    fetchPosts();
    fetchCategories();
  }, []);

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

      setPosts(response.data.items);
      setFilteredPosts(response.data.items);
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
    applyFilters(term, selectedCategory);
  };

  const handleCategoryChange = (e) => {
    const category = e.target.value;
    setSelectedCategory(category);
    applyFilters(searchTerm, category);
  };

  const applyFilters = (searchTerm, categoryId) => {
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

    setFilteredPosts(filtered);
  };

  const handleDelete = async (postId) => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        const token = localStorage.getItem("token");
        await api.delete(`/posts/${postId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        });

        // Refresh posts list
        await fetchPosts();
      } catch (err) {
        console.error("Error deleting post:", err);
        alert("Failed to delete post. Please try again.");
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading posts...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 text-red-600">
        <p>{error}</p>
        <button
          onClick={fetchPosts}
          className="mt-4 px-6 py-2 bg-primary text-white rounded-md hover:bg-green-800 transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <section className="p-3 space-y-6">
      {/* Title and Subtitle */}
      <div>
        <h2 className="text-[30px] text-primary mb-1">Posts Overview</h2>
        <p className="text-green-700 text-sm">
          Manage all blog posts and publications
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            title: "Total Posts",
            value: posts.length,
            icon: "/assets/icons/posts-vector.png",
            change: "+12% from last month",
            invert: true,
          },
          {
            title: "Published",
            value: posts.filter((post) => post.status === "published").length,
            icon: "/assets/icons/published-icon.svg",
            change: "+8% from last month",
            invert: true,
          },
          {
            title: "Drafts",
            value: posts.filter((post) => post.status === "draft").length,
            icon: "/assets/icons/draft-icon.svg",
            change: "+5% from last month",
            invert: true,
          },
          {
            title: "Total Views",
            value: posts.reduce((sum, post) => sum + (post.views || 0), 0),
            icon: "/assets/icons/show-icon.svg",
            change: "+15% from last month",
            invert: false,
          },
        ].map(({ title, value, icon, change, invert }) => (
          <div
            key={title}
            className="bg-white rounded-xl shadow-sm p-5 flex items-center justify-between"
          >
            <div>
              <p className="mt-2 text-sm text-[#4B5563]">{title}</p>
              <p className="text-green-900 text-[20px] md:text-[24px] lg:text-[30px] truncate">
                {value}
              </p>
              <p className="text-[#16A34A] text-xs">{change}</p>
            </div>
            <div className="bg-secondary rounded-full p-3">
              <img
                src={icon}
                className={`${invert ? "invert filter" : ""}`}
                alt=""
              />
            </div>
          </div>
        ))}
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-lg p-4 shadow-md flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-64">
          <FaSearch className="absolute left-3 top-2.5 text-gray-400" />
          <input
            type="text"
            placeholder="Search posts..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-green-700"
            value={searchTerm}
            onChange={handleSearch}
          />
        </div>

        <select
          value={selectedCategory}
          onChange={handleCategoryChange}
          className="px-4 py-2 text-sm bg-[#EFEFEF] rounded border border-[#D1D5DB] transition focus:outline-none focus:ring-2 focus:ring-secondary"
          style={{
            width: "150px",
            appearance: "menulist",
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

      {/* Blog Post Cards */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {filteredPosts.length > 0 ? (
          filteredPosts.map((post) => (
            <div
              key={post._id}
              className="p-4 border-b border-[#E5E7EB] flex flex-col lg:flex-row lg:items-start"
            >
              {/* Image - Show only if it's a proper image URL */}
              {post.featuredImage &&
              post.featuredImage.startsWith("/uploads/") ? (
                <img
                  src={`http://localhost:5000${post.featuredImage}`}
                  alt="Post"
                  className="w-20 h-20 rounded object-cover mr-4"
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
                <div className="flex items-center gap-4 flex-wrap">
                  <h2 className="text-primary font-medium text-lg">
                    {post.title}
                  </h2>
                  <span
                    className={`text-xs px-3 py-1 rounded-full ${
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

                <div className="flex items-center text-xs text-[#6B7280] space-x-4 mt-1 flex-wrap">
                  <span>{post.categories[0]?.name || "Uncategorized"}</span>
                  <span>• {new Date(post.createdAt).toLocaleDateString()}</span>
                  <span>• {post.views || 0} views</span>
                  <span>• By {post.author?.name || "Unknown"}</span>
                </div>
              </div>

              {/* Icons */}
              <div className="flex space-x-3 mt-4 lg:mt-0 lg:self-start">
                <NavLink to={`/blog-detail/${post.slug}`}>
                  <button className="p-2 hover:bg-gray-100 rounded">
                    <img
                      src="assets/icons/view-icon.svg"
                      alt="View"
                      className="w-5 h-5"
                    />
                  </button>
                </NavLink>

                <button
                  onClick={() => handleDelete(post._id)}
                  className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                  title="Delete category"
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-gray-500">
            {searchTerm || selectedCategory !== "all"
              ? "No posts found matching your filters."
              : "No posts found."}
          </div>
        )}
      </div>
    </section>
  );
};

export default PostsOverview;
