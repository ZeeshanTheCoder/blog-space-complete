import React from "react";

const BlogBanner = ({ post }) => {
  return (
    <div className="w-full h-64 sm:h-80 md:h-96 overflow-hidden">
      <img
        src={
          post?.featuredImage
            ? `http://localhost:5000${post.featuredImage}`
            : "/assets/images/blog-banner.jpg"
        }
        alt={post?.title || "Blog Banner"}
        className="w-full h-full object-cover"
      />
    </div>
  );
};

export default BlogBanner;
