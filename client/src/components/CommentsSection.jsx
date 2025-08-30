import { FiHeart, FiUser } from "react-icons/fi";
import { useState, useEffect, useRef } from "react";
import api from "../api/api";

const CommentsSection = ({ postId }) => {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyContent, setReplyContent] = useState("");
  const [currentUserId, setCurrentUserId] = useState(null);

  // Fetch comments for the post and current user info
  useEffect(() => {
    fetchComments();
    getCurrentUserInfo();
  }, [postId]);

  const getCurrentUserInfo = () => {
    try {
      const token = localStorage.getItem("token");
      if (token) {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setCurrentUserId(payload.id);
      }
    } catch (err) {
      console.error("Error getting user info from token:", err);
    }
  };

  const fetchComments = async () => {
    try {
      setLoading(true);
      const response = await api.get(
        `/comments/post/${postId}?tree=true`
      );
      setComments(response.data.comments || []);
      setError(null);
    } catch (err) {
      console.error("Error fetching comments:", err);
      setError("Failed to load comments. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handlePostComment = async () => {
    if (!newComment.trim()) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Please log in to post a comment");
        return;
      }

      const response = await api.post(
        "/comments",
        {
          content: newComment,
          postId: postId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setComments([response.data.comment, ...comments]);
      setNewComment("");
      setError(null);
    } catch (err) {
      console.error("Error posting comment:", err);
      setError("Failed to post comment. Please try again.");
    }
  };

  const handlePostReply = async (parentId) => {
    if (!replyContent.trim()) return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Please log in to post a reply");
        return;
      }

      await api.post(
        "/comments",
        {
          content: replyContent,
          postId: postId,
          parentComment: parentId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await fetchComments();
      setReplyContent("");
      setReplyingTo(null);
      setError(null);
    } catch (err) {
      console.error("Error posting reply:", err);
      setError("Failed to post reply. Please try again.");
    }
  };

  const handleLikeComment = async (commentId) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Please log in to like comments");
        return;
      }

      const response = await api.post(
        `/comments/${commentId}/like`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedComments = updateCommentLikes(
        comments,
        commentId,
        response.data.liked,
        response.data.likesCount,
        currentUserId
      );

      setComments(updatedComments);
    } catch (err) {
      console.error("Error liking comment:", err);
      setError("Failed to like comment. Please try again.");
    }
  };

  const updateCommentLikes = (
    comments,
    commentId,
    liked,
    likesCount,
    userId
  ) => {
    return comments.map((comment) => {
      if (comment._id === commentId) {
        return {
          ...comment,
          likes: liked
            ? [...(comment.likes || []), userId]
            : (comment.likes || []).filter((id) => id !== userId),
          likesCount: likesCount,
        };
      }

      if (comment.children && comment.children.length > 0) {
        return {
          ...comment,
          children: updateCommentLikes(
            comment.children,
            commentId,
            liked,
            likesCount,
            userId
          ),
        };
      }

      return comment;
    });
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?"))
      return;

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Please log in to delete comments");
        return;
      }

      await api.delete(`/comments/${commentId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const updatedComments = removeCommentFromTree(comments, commentId);
      setComments(updatedComments);
      setError(null);
    } catch (err) {
      console.error("Error deleting comment:", err);
      setError("Failed to delete comment. Please try again.");
    }
  };

  const removeCommentFromTree = (comments, commentId) => {
    return comments.filter((comment) => {
      if (comment._id === commentId) {
        return false;
      }

      if (comment.children && comment.children.length > 0) {
        comment.children = removeCommentFromTree(comment.children, commentId);
      }

      return true;
    });
  };

  const hasUserLiked = (comment) => {
    return (
      comment.likes && currentUserId && comment.likes.includes(currentUserId)
    );
  };

  // Recursive component
  const CommentItem = ({ comment, depth = 0 }) => {
    const isAuthor =
      comment.author && currentUserId && comment.author._id === currentUserId;
    const isLiked = hasUserLiked(comment);

    // ✅ each comment gets its own ref
    const localReplyRef = useRef(null);

    useEffect(() => {
      if (replyingTo === comment._id && localReplyRef.current) {
        const textarea = localReplyRef.current;
        textarea.focus();

        const length = textarea.value.length;
        textarea.setSelectionRange(length, length);
      }
    }, [replyingTo, comment._id]);

    return (
      <div className={`${depth > 0 ? "ml-8 mt-3" : "mb-4"}`}>
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-green-800 text-xl font-semibold flex-shrink-0">
            {comment.author && comment.author.avatar ? (
              <img
                src={comment.author.avatar}
                alt={comment.author.name}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <img
                src="/assets/icons/users-vector.png"
                className="filter invert"
                alt=""
              />
            )}
          </div>
          <div className="flex flex-col bg-[#F9FAFB] px-5 py-4 w-full rounded-lg justify-start">
            <span className="text-primary">
              {comment.author ? comment.author.name : "Unknown User"}
            </span>
            <p className="text-sm text-gray-700">{comment.content}</p>
            <div className="flex justify-between text-xs text-[#6B7280] mt-1 items-center">
              <div className="flex items-center gap-5">
                <div
                  className={`flex items-center gap-1 cursor-pointer ${
                    isLiked ? "text-red-500" : ""
                  }`}
                  onClick={() => handleLikeComment(comment._id)}
                >
                  <FiHeart className={isLiked ? "fill-current" : ""} />{" "}
                  {comment.likesCount || comment.likes?.length || 0}
                </div>

                <button
                  className="cursor-pointer"
                  onClick={() =>
                    setReplyingTo(
                      replyingTo === comment._id ? null : comment._id
                    )
                  }
                >
                  Reply
                </button>

                {isAuthor && (
                  <button
                    className="cursor-pointer text-red-500"
                    onClick={() => handleDeleteComment(comment._id)}
                  >
                    Delete
                  </button>
                )}
              </div>
              <span className="text-xs">
                {new Date(comment.createdAt).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>

        {/* Reply input */}
        {replyingTo === comment._id && (
          <div className="mt-3 ml-12">
            <div className="flex items-start gap-3">
              <textarea
                ref={localReplyRef}
                placeholder="Write a reply..."
                className="w-full border border-gray-300 rounded-md p-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
                rows={2}
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2 mt-2">
              <button
                className="px-3 py-1 text-sm text-gray-600 border border-gray-300 rounded hover:bg-gray-100"
                onClick={() => {
                  setReplyingTo(null);
                  setReplyContent("");
                }}
              >
                Cancel
              </button>
              <button
                className="px-3 py-1 bg-primary text-white rounded hover:bg-green-800 transition text-sm"
                onClick={() => handlePostReply(comment._id)}
                disabled={!replyContent.trim()}
              >
                Post Reply
              </button>
            </div>
          </div>
        )}

        {/* Nested comments */}
        {comment.children && comment.children.length > 0 && (
          <div className="mt-3">
            {comment.children.map((child) => (
              <CommentItem key={child._id} comment={child} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm mt-6">
      <h3 className="text-green-900 font-semibold mb-4">Comments</h3>

      {error && (
        <div className="bg-red-50 text-red-700 p-3 rounded-md mb-4 text-sm">
          {error}
        </div>
      )}

      {/* New Comment */}
      <div className="flex items-start gap-3 mb-4">
        <div className="flex">
          <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-green-800 text-xl font-semibold">
            <img
              src="/assets/icons/users-vector.png"
              className="filter invert"
              alt=""
            />
          </div>
        </div>
        <textarea
          placeholder="Write a comment..."
          className="w-full border border-gray-300 rounded-md p-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500"
          rows={3}
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />
      </div>
      <div className="flex justify-end">
        <button
          className="px-4 py-2 justify-end bg-primary text-white rounded hover:bg-green-800 transition text-sm mb-6 disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handlePostComment}
          disabled={!newComment.trim()}
        >
          Post Comment
        </button>
      </div>

      {loading && (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-gray-600 text-sm">Loading comments...</p>
        </div>
      )}

      {!loading && comments.length === 0 ? (
        <div className="text-center py-4 text-gray-500 text-sm">
          No comments yet. Be the first to comment!
        </div>
      ) : (
        comments.map((comment) => (
          <CommentItem key={comment._id} comment={comment} />
        ))
      )}
    </div>
  );
};

export default CommentsSection;
