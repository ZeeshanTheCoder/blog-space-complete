import { FiUser, FiHeart, FiMessageCircle, FiShare2 } from "react-icons/fi";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../api/api";

const BlogContent = ({ post }) => {
  const { user, token } = useAuth();
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(post.likes?.length || 0);
  const [commentsCount, setCommentsCount] = useState(0);

  // Check if current user has liked this post
  useEffect(() => {
    if (user && post.likes) {
      const userLiked = post.likes.some((like) => String(like) === user.id);
      setIsLiked(userLiked);
    }
  }, [user, post.likes]);

  // Fetch comments count
  useEffect(() => {
    const fetchCommentsCount = async () => {
      try {
        const response = await api.get(
          `/comments/post/${post._id}?tree=false&includePending=false&page=1&limit=1`
        );
        setCommentsCount(response.data.total || 0);
      } catch (error) {
        console.error("Error fetching comments count:", error);
        // If there's an error, you can set a default value or keep it as 0
      }
    };

    fetchCommentsCount();
  }, [post._id]);

  // Safe function to parse tags
  const getTags = () => {
    if (!post.tags || post.tags.length === 0) return [];

    try {
      // Check if the first tag is a stringified array
      if (typeof post.tags[0] === "string" && post.tags[0].startsWith("[")) {
        return JSON.parse(post.tags[0]);
      }
      // If it's already an array, return it directly
      if (Array.isArray(post.tags[0])) {
        return post.tags[0];
      }
      // Otherwise, return all tags as they are
      return post.tags;
    } catch (error) {
      console.error("Error parsing tags:", error);
      // If parsing fails, return the original tags array
      return post.tags;
    }
  };

  const handleLike = async () => {
    if (!user) {
      alert("Please login to like this post");
      return;
    }

    try {
      const response = await api.patch(
        `/posts/${post._id}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 200) {
        setIsLiked(response.data.liked);
        setLikesCount(response.data.likes);
      }
    } catch (error) {
      console.error("Error toggling like:", error);
      if (error.response?.status === 401) {
        alert("Please login again to like this post");
      } else {
        alert("Failed to like the post. Please try again.");
      }
    }
  };

  const tags = getTags();

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h1 className="text-2xl text-center font-bold mt-5 mb-10">{post.title}</h1>

      {/* Meta Info */}
      <div className="my-4 flex">
        {post.categories?.[0] && (
          <span className="bg-green-100 mr-3 text-green-700 text-sm px-3 py-1 rounded-full">
            {post.categories[0].name}
          </span>
        )}
        <p className="text-sm text-gray-500 mt-1">
          {new Date(post.createdAt).toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      </div>

      {/* Author */}
      <div className="flex items-center space-x-4">
        <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-xl">
          <img
            src={post.author?.avatar || "/assets/icons/users-vector.png"}
            className="filter invert"
            alt=""
          />
        </div>
        <div>
          <h2 className="text-lg text-green-900">
            {post.author?.name || "Unknown Author"}
          </h2>
          <p className="text-sm text-gray-500">Blog Writer</p>
        </div>
      </div>

      {/* Content */}
      <div
        className="max-w-3xl mx-auto p-6 text-gray-800 leading-relaxed space-y-6"
        dangerouslySetInnerHTML={{ __html: post.content }}
      />

      {/* Footer (Tags & Reactions) */}
      <div className="container m-6">
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
          <div className="icon-1 flex gap-5">
            <button
              onClick={handleLike}
              className={`flex items-center gap-3 ${
                isLiked ? "text-red-500" : "text-gray-600 hover:text-red-500"
              } transition-colors`}
            >
              <FiHeart className={isLiked ? "fill-current" : ""} />
              {likesCount}
            </button>
            <div className="flex items-center gap-3">
              <FiMessageCircle /> {commentsCount}
            </div>
            <button className="flex items-center gap-3 text-gray-600 hover:text-blue-500 transition-colors">
              <FiShare2 /> Share
            </button>
          </div>
        </div>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {tags.map((tag, idx) => (
              <span
                key={idx}
                className="bg-[#F3F4F6] text-[#374151] text-xs px-3 py-1 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogContent;
