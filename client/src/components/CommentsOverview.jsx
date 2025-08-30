import React, { useState, useEffect } from "react";
import { FaSearch } from "react-icons/fa";
import { FiTrash2 } from "react-icons/fi";
import api from "../api/api";

const CommentOverview = () => {
  const [comments, setComments] = useState([]);
  const [filteredComments, setFilteredComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchComments();
  }, []);

  const fetchComments = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      const res = await api.get("/comments", {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true,
      });

      setComments(res.data.comments || []);
      setFilteredComments(res.data.comments || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching comments:", err);
      setError("Failed to load comments. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      try {
        const token = localStorage.getItem("token");
        await api.delete(`/comments/${commentId}`, {
          headers: { Authorization: `Bearer ${token}` },
          withCredentials: true,
        });
        await fetchComments();
      } catch (err) {
        console.error("Error deleting comment:", err);
        alert("Failed to delete comment. Please try again.");
      }
    }
  };

  const handleSearch = (e) => {
    const term = e.target.value.toLowerCase();
    setSearchTerm(term);
    const filtered = comments.filter(
      (c) =>
        c.content.toLowerCase().includes(term) ||
        (c.author?.name && c.author.name.toLowerCase().includes(term)) ||
        (c.author?.email && c.author.email.toLowerCase().includes(term)) ||
        (c.post?.title && c.post.title.toLowerCase().includes(term))
    );
    setFilteredComments(filtered);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading comments...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 text-red-600">
        <p>{error}</p>
        <button
          onClick={fetchComments}
          className="mt-4 px-6 py-2 bg-primary text-white rounded-md hover:bg-green-800 transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <section className="p-4 sm:p-6 space-y-6">
      <div className="flex flex-col gap-5">
        {/* Title - Responsive */}
        <div className="text-center sm:text-left">
          <h2 className="text-2xl sm:text-3xl text-primary mb-1">
            Comments Overview
          </h2>
          <p className="text-green-700 text-sm">
            Manage all user comments and discussions
          </p>
        </div>

        {/* Search Bar - Responsive */}
        <div className="bg-white rounded-lg p-4 shadow-md">
          <div className="relative w-full sm:max-w-md">
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
            <input
              type="text"
              placeholder="Search users by name, email, or role..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-green-700"
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
        </div>
      </div>

      {/* Comments Table - Responsive */}
      <div className="bg-white rounded-lg shadow-md ">
        {filteredComments.length > 0 ? (
          <div className="w-full ">
            <table className="min-w-full text-sm text-left text-gray-700">
              <thead className="bg-gray-100 text-xs uppercase text-gray-600">
                <tr>
                  <th className="px-3 py-3 sm:px-4 sm:py-3">Article</th>
                  <th className="px-3 py-3 sm:px-4 sm:py-3">Comment</th>
                  <th className="px-3 py-3 sm:px-4 sm:py-3 ">Author</th>
                  <th className="px-3 py-3 sm:px-4 sm:py-3 ">Email</th>
                  <th className="px-3 py-3 sm:px-4 sm:py-3">Date</th>
                  <th className="px-3 py-3 sm:px-4 sm:py-3 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredComments.map((comment) => (
                  <tr
                    key={comment._id}
                    className="border-b last:border-0 hover:bg-gray-50"
                  >
                    <td className="px-3 py-3 sm:px-4 font-medium text-primary whitespace-nowrap max-w-[120px] sm:max-w-xs truncate">
                      {comment.post?.title || "Unknown Post"}
                    </td>
                    <td className="px-3 py-3 sm:px-4 max-w-[150px] sm:max-w-xs truncate">
                      {comment.content}
                    </td>
                    <td className="px-3 py-3 sm:px-4 whitespace-nowrap ">
                      {comment.author?.name || "Unknown"}
                    </td>
                    <td className="px-3 py-3 sm:px-4 whitespace-nowrap ">
                      {comment.author?.email || "N/A"}
                    </td>
                    <td className="px-3 py-3 sm:px-4 whitespace-nowrap">
                      {new Date(comment.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-3 flex justify-center sm:px-4 text-right">
                      <button
                        onClick={() => handleDelete(comment._id)}
                        className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50"
                        title="Delete comment"
                      >
                        <FiTrash2 />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            {searchTerm
              ? "No comments found matching your search."
              : "No comments found."}
          </div>
        )}
      </div>
    </section>
  );
};

export default CommentOverview;
