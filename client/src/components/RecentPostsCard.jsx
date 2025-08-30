import React, { useEffect, useState } from "react";
import { HiOutlineDotsHorizontal } from "react-icons/hi";
import api from "../api/api";

const RecentPostsCard = ({ onNavigate }) => {
  const [posts, setPosts] = useState([]);

  // helper to extract array from various response shapes
  const extractArray = (data) => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.items)) return data.items;
    if (Array.isArray(data.posts)) return data.posts;
    if (Array.isArray(data.results)) return data.results;
    return [];
  };

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const token = localStorage.getItem("token") || "";

        const res = await api.get("/posts", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        });

        const dataArray = extractArray(res.data);
        setPosts(dataArray);
      } catch (error) {
        console.error("Error fetching posts:", error);
        setPosts([]);
      }
    };

    fetchPosts();
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4">
        <h2 className="text-primary text-lg font-medium">Recent Posts</h2>
        <HiOutlineDotsHorizontal className="text-gray-500 text-xl cursor-pointer" />
      </div>

      {/* Table Header */}
      <div className="grid grid-cols-2 px-6 py-2 bg-[#F9FAFB] text-gray-500 text-[12px]">
        <div>TITLE</div>
        <div>AUTHOR</div>
      </div>

      {/* Table Rows */}
      {posts && posts.length > 0 ? (
        posts.slice(0, 5).map((post, index) => (
          <div
            key={post._id || index}
            className="grid grid-cols-2 px-6 py-4 border-t border-gray-100 items-center text-sm"
          >
            {/* Title + Category (category may be in categories array) */}
            <div>
              <p className="text-[#111827] font-normal text-[14px]">
                {post.title || "Untitled"}
              </p>
              <p className="text-[#6B7280]">
                {Array.isArray(post.categories)
                  ? post.categories[0]?.name || "Uncategorized"
                  : post.category || "Uncategorized"}
              </p>
            </div>

            {/* Author with Icon */}
            <div className="flex items-center space-x-2">
              <div className="bg-secondary rounded-full p-2 text-black">
                <img
                  src="/assets/icons/users-vector.png"
                  className="invert"
                  alt=""
                />
              </div>
              <span className="text-black">
                {post.author?.name || "Unknown"}
              </span>
            </div>
          </div>
        ))
      ) : (
        <p className="text-center py-4 text-gray-500">No posts found</p>
      )}

      {/* View All Posts — pushed to bottom */}
      <div
        className="bg-[#F9FAFB] text-secondary text-sm py-3 px-7 rounded-b-xl cursor-pointer hover:underline mt-auto"
        onClick={() => onNavigate && onNavigate("Posts")}
      >
        View All Posts
      </div>
    </div>
  );
};

export default RecentPostsCard;
