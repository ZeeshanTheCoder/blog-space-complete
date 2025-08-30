import React, { useState, useEffect } from "react";
import { FaRegEye } from "react-icons/fa";
import { NavLink } from "react-router-dom";
import api from "../api/api";

const LatestPosts = () => {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [totalPosts, setTotalPosts] = useState(0);

  const authors = [
    {
      name: "Marcus Rodriguez",
      posts: 11,
      avatar: "/assets/icons/user-icon.svg",
      bio: "Environmental Advocate",
    },
    {
      name: "Emma Thompson",
      posts: 8,
      avatar: "/assets/icons/user-icon.svg",
      bio: "Creative Writing Coach",
    },
  ];

  // Fetch initial data
  useEffect(() => {
    fetchPosts();
  }, []);

  // Fetch posts from API
  const fetchPosts = async (pageNum = 1) => {
    try {
      const response = await api.get(`/posts?page=${pageNum}&limit=2`);
      const { items, total, pages } = response.data;

      if (pageNum === 1) {
        setPosts(items);
        setTotalPosts(total);
      } else {
        setPosts((prevPosts) => [...prevPosts, ...items]);
      }

      setHasMore(pageNum < pages);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching posts:", error);
      setLoading(false);
    }
  };

  // Handle load more button click
  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPosts(nextPage);
  };

  const fetchAllPostsForCategories = async () => {
    try {
      const response = await api.get(`/posts`);
      const { items } = response.data;

      const categoryCountMap = {};
      items.forEach((post) => {
        post.categories.forEach((cat) => {
          if (!categoryCountMap[cat._id]) {
            categoryCountMap[cat._id] = { ...cat, postCount: 1 };
          } else {
            categoryCountMap[cat._id].postCount += 1;
          }
        });
      });

      const sortedCategories = Object.values(categoryCountMap).sort(
        (a, b) => b.postCount - a.postCount
      );

      setCategories(sortedCategories);
    } catch (error) {
      console.error("Error fetching all posts for categories:", error);
    }
  };

  // useEffect
  useEffect(() => {
    fetchPosts(); // Paginated for UI
    fetchAllPostsForCategories(); // Full data for categories
  }, []);

  if (loading) {
    return (
      <section className="bg-[#E6F4EC] min-h-screen py-10 px-4 sm:px-6 lg:px-20">
        <div className="max-w-5xl mx-auto">
          <p className="text-center text-primary">Loading posts...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-[#E6F4EC] min-h-screen py-10 px-4 sm:px-6 lg:px-20">
      {/* Heading */}
      <div className="max-w-5xl mx-auto mb-8">
        <h2 className="text-3xl font-medium text-primary mb-2">Latest Posts</h2>
        <p className="text-[#374151] text-base">
          Discover fresh perspectives and inspiring stories.
        </p>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto flex flex-col lg:flex-row gap-10">
        {/* Left Column - Blog Post Cards */}
        <div className="lg:w-3/5 space-y-6">
          {posts.map((post) => (
            <article key={post._id} className="bg-white rounded-lg shadow-md">
              <NavLink to={`/blog-detail/${post.slug}`}>
                <img
                  src={
                    post.featuredImage
                      ? `http://localhost:5000${post.featuredImage}`
                      : "assets/images/post-banner.jpg"
                  }
                  alt={post.title}
                  className="w-full rounded-t-lg object-cover h-48"
                />
              </NavLink>

              <div className="p-6">
                {post.categories && post.categories.length > 0 && (
                  <span className="inline-block bg-secondary text-primary text-xs px-3 py-1 rounded-full mb-3">
                    {post.categories[0].name}
                  </span>
                )}
                <span className="inline-block text-[#6B7280] text-xs px-3 py-1 rounded-full mb-3 ml-2">
                  {new Date(post.createdAt).toLocaleDateString("en-US", {
                    month: "long",
                    day: "numeric",
                  })}
                </span>
                <NavLink to={`/blog-detail/${post.slug}`}>
                  <h3 className="text-xl text-primary font-medium mb-2">
                    {post.title}
                  </h3>
                </NavLink>
                <div
                  className="text-[#374151] text-sm mb-6 leading-relaxed line-clamp-2"
                  dangerouslySetInnerHTML={{
                    __html:
                      post.excerpt || post.content.substring(0, 150) + "...",
                  }}
                />
                <div className="flex items-center justify-between">
                  {/* Author Info */}
                  <div className="flex items-center space-x-3">
                    <div className="rounded-full bg-secondary p-3">
                      <img
                        src={
                          post.author?.avatar || "/assets/icons/user-icon.svg"
                        }
                        alt={post.author?.name || "Author"}
                        className="w-6 h-6"
                      />
                    </div>
                    <div>
                      <p className="text-primary text-sm">
                        {post.author?.name || "Unknown Author"}
                      </p>
                      <p className="text-[#4B5563] text-xs">
                        {post.author?.bio || "Blog Writer"}
                      </p>
                    </div>
                  </div>

                  {/* Views Icon */}
                  <div className="flex items-center text-gray-500 space-x-1">
                    <FaRegEye />
                    <span className="text-xs">{post.views || "0"}</span>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Right Column - Sidebar */}
        <aside className="lg:w-2/5 flex flex-col gap-8">
          {/* Popular Categories */}
          <div className="bg-white rounded-lg p-6 shadow-md">
            <h4 className="text-lg font-medium text-primary mb-4">
              Popular Categories
            </h4>
            <ul className="space-y-3 text-gray-700 text-sm">
              {categories.slice(0, 5).map((category) => (
                <li
                  key={category._id}
                  className="flex justify-between items-center"
                >
                  <div className="flex items-center space-x-2">
                    <div className="bg-secondary rounded-full p-2 flex items-center justify-center w-8 h-8">
                      <img
                        src={`/assets/icons/${category.name.toLowerCase()}-vector.png`}
                        alt={category.name}
                        onError={(e) => {
                          e.target.src =
                            "/assets/icons/default-category-icon.svg";
                        }}
                      />
                    </div>
                    <span>{category.name}</span>
                  </div>

                  <span className="text-gray-500">
                    {category.postCount || "0"} posts
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Featured Authors */}
          <div className="bg-white rounded-lg p-6 shadow-md">
            <h4 className="text-lg text-gray-900 mb-4">Featured Authors</h4>
            <ul className="space-y-4">
              {authors.map((author) => (
                <li
                  key={author.name}
                  className="flex items-center justify-between"
                >
                  {/* Left side: avatar + info */}
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="rounded-full bg-secondary p-3">
                      <img
                        src={author.avatar}
                        alt={author.name}
                        className="object-cover"
                      />
                    </div>
                    <div className="flex flex-col truncate">
                      <span className="text-primary text-base truncate">
                        {author.name}
                      </span>
                      <span className="text-[#4B5563] text-sm truncate">
                        {author.bio} • {author.posts} posts
                      </span>
                    </div>
                  </div>

                  <div className="flex-shrink-0 p-2">
                    <img src="assets/icons/add-user-icon.svg" alt="Add User" />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>

      {/* Load More Button - Only show if there are more posts */}
      {hasMore && (
        <div className="mt-10 flex justify-center">
          <button
            className="bg-primary hover:bg-green-800 text-white px-8 py-3 rounded-lg"
            onClick={handleLoadMore}
          >
            Load More Posts
          </button>
        </div>
      )}
    </section>
  );
};

export default LatestPosts;
