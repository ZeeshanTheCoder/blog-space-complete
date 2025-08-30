import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import AuthorSidebar from "../components/AuthorSidebar";
import BlogBanner from "../components/BlogBanner";
import BlogContent from "../components/BlogContent";
import CommentsSection from "../components/CommentsSection";
import Footer from "../components/Footer";
import Navbar from "../components/Navbar";
import api from "../api/api";

const BlogDetail = () => {
  const { slug } = useParams(); // slug from URL
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const res = await api.get(`/posts/${slug}`);
        setPost(res.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching post:", error);
        setLoading(false);
      }
    };

    if (slug) fetchPost();
  }, [slug]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="bg-[#ECF5EC] min-h-screen flex items-center justify-center">
          <p className="text-primary">Loading post...</p>
        </div>
        <Footer />
      </>
    );
  }

  if (!post) {
    return (
      <>
        <Navbar />
        <div className="bg-[#ECF5EC] min-h-screen flex items-center justify-center">
          <p className="text-red-500">Post not found</p>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="bg-[#ECF5EC]">
        {/* Pass post data to Banner */}
        <BlogBanner post={post} />
        <main className="max-w-7xl mx-auto px-4 py-8 lg:flex lg:gap-8">
          <div className="lg:w-2/3 space-y-6">
            {/* Blog Content */}
            <BlogContent post={post} />
            <CommentsSection postId={post._id} />
          </div>
          <div className="lg:w-1/3 mt-8 lg:mt-0">
            {/* Author Sidebar */}
            <AuthorSidebar author={post.author} categories={post.categories} />
          </div>
        </main>
      </div>
      <Footer />
    </>
  );
};

export default BlogDetail;
