import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import CategoriesHeader from "../components/CategoriesHeader";
import CategoriesSearch from "../components/CategoriesSearch";
import Footer from "../components/Footer";
import CategoryGrid from "../components/CategoryGrid";
import api from "../api/api";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("Popular");

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    filterAndSortCategories();
  }, [categories, searchTerm, sortOption]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const categoriesResponse = await api.get("/categories");
      const categoriesData = categoriesResponse.data;

      const categoriesWithPosts = await Promise.all(
        categoriesData.map(async (category) => {
          try {
            const postsResponse = await api.get(
              `/posts?category=${category._id}&limit=1`
            );

            const followers = Math.floor(Math.random() * 2000) + 100;

            const tags = [];
            if (postsResponse.data.total > 30) tags.push("Trending");
            else if (postsResponse.data.total > 20) tags.push("Popular");
            else if (postsResponse.data.total <= 5) tags.push("New");

            return {
              _id: category._id,
              title: category.name,
              description: category.description,
              posts: postsResponse.data.total,
              followers: followers.toLocaleString(),
              tags: tags,
              createdAt: category.createdAt,
            };
          } catch (err) {
            return {
              _id: category._id,
              title: category.name,
              description: category.description,
              posts: 0,
              followers: 0,
              tags: [],
              createdAt: category.createdAt,
            };
          }
        })
      );

      setCategories(categoriesWithPosts);
      setError(null);
    } catch (err) {
      console.error("Error fetching categories:", err);
      setError("Failed to load categories. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortCategories = () => {
    let filtered = [...categories];

    // Filter by search
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (cat) =>
          cat.title.toLowerCase().includes(term) ||
          (cat.description && cat.description.toLowerCase().includes(term))
      );
    }

    // Sort
    switch (sortOption) {
      case "Newest":
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case "Name":
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "Popular":
      default:
        filtered.sort((a, b) => b.posts - a.posts);
        break;
    }

    setFilteredCategories(filtered);
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  const handleSortChange = (option) => {
    setSortOption(option);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <CategoriesHeader />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading categories...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <CategoriesHeader />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center text-red-600">
            <p>{error}</p>
            <button
              onClick={fetchCategories}
              className="mt-4 px-6 py-2 bg-primary text-white rounded-md hover:bg-green-800 transition"
            >
              Try Again
            </button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <CategoriesHeader />
      <CategoriesSearch
        onSearch={handleSearch}
        onSortChange={handleSortChange}
        count={filteredCategories.length}
      />
      <CategoryGrid categories={filteredCategories} />
      <Footer />
    </>
  );
};

export default Categories;
