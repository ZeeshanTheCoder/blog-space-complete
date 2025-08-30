import React, { useState, useCallback, useEffect } from "react";
import { FaArrowLeft } from "react-icons/fa";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { Link, NavLink, useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import "./Editor.css";
import api from "../api/api";

const PRIMARY_GREEN = "#2E5A2E";
const SECONDARY_GREEN = "#98CF98";

const UpdatePost = () => {
  const { postId } = useParams();
  const { user, getAccessToken } = useAuth(); // Use getAccessToken from auth context
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [featuredImage, setFeaturedImage] = useState(null);
  const [readingTime, setReadingTime] = useState(1);
  const [status, setStatus] = useState("draft");
  const [categories, setCategories] = useState([]);

  const maxTitleLength = 100;

  // Fetch all posts and categories, then find the specific post
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [postsResponse, categoriesResponse] = await Promise.all([
          api.get("/posts"),
          api.get("/categories")
        ]);

        const posts = postsResponse.data.items;
        // Find the post with matching ID
        const postData = posts.find(post => post._id === postId);
        
        if (!postData) {
          setError("Post not found");
          setLoading(false);
          return;
        }
        
        // Check if current user is the author of the post
        if (postData.author._id !== user.id) {
          setError("You are not authorized to edit this post");
          setLoading(false);
          return;
        }

        // Set form values from post data
        setTitle(postData.title);
        setContent(postData.content);
        
        // Handle tags which might be stored as stringified array
        if (postData.tags && postData.tags.length > 0) {
          if (typeof postData.tags[0] === 'string' && postData.tags[0].startsWith('["')) {
            try {
              const parsedTags = JSON.parse(postData.tags[0]);
              setTags(Array.isArray(parsedTags) ? parsedTags : []);
            } catch (e) {
              setTags(postData.tags);
            }
          } else {
            setTags(postData.tags);
          }
        }
        
        setStatus(postData.status);
        
        // Set category if post has categories
        if (postData.categories && postData.categories.length > 0) {
          setCategory(postData.categories[0]._id);
        }
        
        // Set featured image if exists
        if (postData.featuredImage) {
          setFeaturedImage({
            preview: `http://localhost:5000${postData.featuredImage}`,
            name: postData.featuredImage.split('/').pop()
          });
        }
        
        setCategories(categoriesResponse.data);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    if (postId && user) {
      fetchData();
    }
  }, [postId, user]);

  // Simple reading time calculation (1 min per 200 words)
  useEffect(() => {
    const plainText = content.replace(/<[^>]+>/g, ""); // Remove HTML tags
    const wordCount = plainText.trim().split(/\s+/).length; // Count words
    const time = Math.max(1, Math.ceil(wordCount / 200)); // Reading time in minutes
    setReadingTime(time);
  }, [content]);

  const handleTagInputKeyDown = (e) => {
    if (e.key === "Enter" && tagInput.trim() !== "") {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleImageDrop = useCallback((e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (
      file &&
      (file.type === "image/png" || file.type === "image/jpeg") &&
      file.size <= 9 * 1024 * 1024
    ) {
      const preview = URL.createObjectURL(file);
      setFeaturedImage({ file, preview });
    } else {
      alert("Please upload a PNG or JPG image up to 9MB.");
    }
  }, []);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (
      file &&
      (file.type === "image/png" || file.type === "image/jpeg") &&
      file.size <= 9 * 1024 * 1024
    ) {
      const preview = URL.createObjectURL(file);
      setFeaturedImage({ file, preview });
    } else {
      alert("Please upload a PNG or JPG image up to 9MB.");
    }
  };

  const handleSaveDraft = async () => {
    await handleSubmit("draft");
  };

  const handlePublish = async () => {
    await handleSubmit("published");
  };

  const handleSubmit = async (newStatus) => {
    try {
      // Get the access token using the auth context method
      const token = getAccessToken ? getAccessToken() : localStorage.getItem("token");
      
      if (!token) {
        alert("Authentication token not found. Please log in again.");
        navigate("/login");
        return;
      }

      const formData = new FormData();
      formData.append("title", title);
      formData.append("content", content);
      formData.append("status", newStatus);
      
      // Add category if selected
      if (category) {
        formData.append("categories", category);
      }
      
      // Add tags as JSON string
      if (tags.length > 0) {
        formData.append("tags", JSON.stringify(tags));
      }
      
      // Add featured image if it's a new file
      if (featuredImage && featuredImage.file) {
        formData.append("featuredImage", featuredImage.file);
      }

      const response = await api.put(
        `/posts/${postId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 200) {
        alert(`Post ${newStatus === "published" ? "published" : "saved"} successfully!`);
        navigate("/author-dashboard");
      }
    } catch (err) {
      console.error("Error updating post:", err);
      
      if (err.response?.status === 401) {
        alert("Your session has expired. Please log in again.");
        navigate("/login");
      } else {
        alert("Failed to update post. Please try again.");
      }
    }
  };

  if (loading) {
    return (
      <>
        <nav className="w-full bg-white py-3 px-4 border-b border-gray-200">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <NavLink to="/">
              <div className="text-primary text-[24px] leading-8 font-[pacifico]">
                BlogSpace
              </div>
            </NavLink>
            <Link
              to="/author-dashboard"
              className="flex items-center text-primary text-sm hover:underline"
            >
              <FaArrowLeft className="mr-2" />
              Back to Posts
            </Link>
          </div>
        </nav>
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-md space-y-6">
          <div className="text-center py-8">Loading post data...</div>
        </div>
      </>
    );
  }

  if (error) {
    return (
      <>
        <nav className="w-full bg-white py-3 px-4 border-b border-gray-200">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <NavLink to="/">
              <div className="text-primary text-[24px] leading-8 font-[pacifico]">
                BlogSpace
              </div>
            </NavLink>
            <Link
              to="/author-dashboard"
              className="flex items-center text-primary text-sm hover:underline"
            >
              <FaArrowLeft className="mr-2" />
              Back to Posts
            </Link>
          </div>
        </nav>
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-md space-y-6">
          <div className="text-center text-red-600 py-8">
            <p>{error}</p>
            <button
              onClick={() => navigate("/author-dashboard")}
              className="mt-4 px-6 py-2 bg-primary text-white rounded-md hover:bg-green-800 transition"
            >
              Back to Posts
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <nav className="w-full bg-white py-3 px-4 border-b border-gray-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <NavLink to="/">
            <div className="text-primary text-[24px] leading-8 font-[pacifico]">
              BlogSpace
            </div>
          </NavLink>
          {/* Back to Posts link */}
          <Link
            to="/author-dashboard"
            className="flex items-center text-primary text-sm hover:underline"
          >
            <FaArrowLeft className="mr-2" />
            Back to Posts
          </Link>
        </div>
      </nav>
      <div className="max-w-4xl mx-auto p-6 bg-white rounded-xl shadow-md space-y-6">
        {/* Title and category + reading time */}
        <div className="flex-1 relative">
          <input
            type="text"
            className="rounded-md text-gray-400 placeholder-gray-400 border-none text-3xl focus:outline-none w-full"
            placeholder="Enter your article title"
            maxLength={maxTitleLength}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="flex justify-between items-center m-1">
            <div className="text-gray-400">Title</div>
            <div className="top-1.5 right-3 text-sm text-gray-400 select-none">
              {title.length}/{maxTitleLength}
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:space-x-4 space-y-4 md:space-y-0">
          <div className="flex flex-col flex-1">
            <label htmlFor="" className="text-[#374151] mb-1">
              Category
            </label>
            <select
              className="border border-[#E5E7EB] bg-[#F9FAFB] rounded-2xl p-3 text-[#6B7280] max-w focus:outline-none"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="" disabled>
                Select a category
              </option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col flex-1">
            <label htmlFor="" className="text-[#374151] mb-1">
              Reading Time
            </label>
            <div className="flex gap-2 border border-[#E5E7EB] bg-[#F9FAFB] rounded-2xl p-3 max-w text-[#6B7280] focus:outline-none">
              <img src="/assets/icons/time-vector.svg" alt="" />
              <span className="text-[#4B5563]"> {readingTime} min read</span>
            </div>
          </div>
        </div>

        {/* React Quill Editor */}
        <div className="flex flex-col">
          <label htmlFor="" className="text-[#374151] mb-1">
            Content
          </label>
          <ReactQuill
            id="content"
            theme="snow"
            value={content}
            onChange={setContent}
            placeholder="Start writing your article..."
            modules={{
              toolbar: {
                container: [
                  ["bold", "italic", "underline"], // group 1
                  [{ header: [1, 2, 3, false] }], // group 2
                  [{ list: "ordered" }, { list: "bullet" }, "blockquote"], // group 3
                  ["link"], // group 4
                ],
                handlers: {},
              },
            }}
            formats={[
              "header",
              "bold",
              "italic",
              "underline",
              "list",
              "bullet",
              "blockquote",
              "link",
            ]}
            className="min-h-[300px] bg-white rounded-md"
          />
        </div>

        {/* Featured Image uploader */}
        <div
          onDrop={handleImageDrop}
          onDragOver={(e) => e.preventDefault()}
          className="mt-6 flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-10 cursor-pointer text-gray-400 hover:border-primary transition"
          onClick={() => document.getElementById("featuredImageInput").click()}
        >
          {featuredImage ? (
            <div className="text-center">
              <p className="text-gray-700 mb-2 font-semibold">
                Selected Image:
              </p>
              <img
                src={featuredImage.preview}
                alt="Preview"
                className="mx-auto mb-2 max-h-60 rounded-md shadow"
              />
              <p className="text-sm text-gray-600">{featuredImage.name}</p>
            </div>
          ) : (
            <>
              <div className="bg-[#F3F4F6] p-4 rounded-full mb-3">
                <img src="/assets/icons/image-icon.svg" alt="" />
              </div>
              <p className="mb-1 font-semibold">
                Drag and drop an image here, or click to browse
              </p>
              <p className="text-sm">PNG, JPG up to 9MB</p>
            </>
          )}
          <input
            type="file"
            accept="image/png, image/jpeg"
            id="featuredImageInput"
            className="hidden"
            onChange={handleImageChange}
          />
        </div>

        {/* Tags input */}
        <div className="mt-2">
          <input
            type="text"
            placeholder="Add tags (press Enter to add)"
            className="border border-[#E5E7EB] rounded-2xl p-3 text-[#6B7280] max-w focus:outline-none w-full focus:ring-2 focus:ring-[#E5E7EB]"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleTagInputKeyDown}
          />

          <div className="flex flex-wrap mt-2 gap-2">
            {tags.map((tag) => (
              <div
                key={tag}
                className="bg-[#98CF98] text-primary px-3 py-1 rounded-full flex items-center space-x-2 text-sm font-medium select-none"
              >
                <span>{tag}</span>
                <button
                  onClick={() => removeTag(tag)}
                  className="text-[#2E5A2E] hover:text-primary"
                  aria-label={`Remove tag ${tag}`}
                  type="button"
                >
                  &times;
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Buttons */}
        <div className="block sm:space-x-4 justify-start sm:flex md:justify-between">
          <button
            className="px-4 py-2 flex gap-2 border border-[#D1D5DB] rounded-md text-gray-700 hover:bg-gray-100 transition"
            onClick={handleSaveDraft}
          >
            <img src="/assets/icons/save.svg" alt="" />
            Save Draft
          </button>
          <button
            className={`px-4 py-2 border flex gap-2 border-[#2E5A2E] rounded-md text-primary hover:bg-primary hover:text-white transition`}
            onClick={() => alert("Preview mode is coming soon!")}
          >
            <img
              src="/assets/icons/preview.svg"
              className="hover:invert"
              width="15"
              height="15"
              alt=""
            />
            Preview
          </button>
          <button
            className="px-4 py-2 bg-primary hover:bg-[#245124] flex gap-2 text-white rounded-md transition"
            onClick={handlePublish}
          >
            <img
              src="/assets/icons/publish-article.svg"
              width="15"
              height="15"
              alt=""
            />
            Publish Article
          </button>
        </div>
      </div>
    </>
  );
};

export default UpdatePost;