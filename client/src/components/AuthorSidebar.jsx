import React from "react";

const AuthorSidebar = ({ author, categories }) => {
  const defaultAuthor = {
    name: "Emma Thompson",
    bio: "Creative Writing Coach",
    articles: 18,
    followers: "2.4k",
  };

  // Use the author from props or fallback to default
  const authorData = author && author.name ? author : defaultAuthor;

  return (
    <aside className="flex flex-col gap-5">
      {/* Author Bio */}
      <div className="max-w-sm bg-white rounded-xl shadow-md p-6 space-y-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center text-xl">
            <img
              src={author?.avatar || "/assets/icons/users-vector.png"}
              className="filter invert"
              alt=""
            />
          </div>
          <div>
            <h2 className="text-lg text-primary">{authorData.name}</h2>
            <p className="text-sm text-gray-500">
              {authorData.bio || "Blog Writer"}
            </p>
          </div>
        </div>
        <p className="text-gray-700 text-sm">
          {authorData.description ||
            `${authorData.name} is a passionate writer with experience in creating engaging content. ${authorData.name} enjoys sharing insights and perspectives on various topics.`}
        </p>
        <button className="flex bg-green-900 text-white rounded px-4 py-2 hover:bg-green-700 transition">
          Follow {authorData.name.split(" ")[0]}
        </button>
        <p className="text-[#4B5563] text-xs">
          {authorData.articles || "0"} articles • {authorData.followers || "0"}{" "}
          followers
        </p>
      </div>

      {/* Post Categories */}
      {categories && categories.length > 0 && (
        <div className="max-w-sm bg-white rounded-xl shadow-md p-6 space-y-4">
          <h4 className="text-green-900 font-semibold mb-2">Post Categories</h4>
          <ul className="text-sm text-green-800 space-y-2">
            {categories.map((category) => (
              <li key={category._id} className="flex items-center">
                <span className="w-2 h-2 bg-secondary rounded-full mr-2"></span>
                {category.name}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Related Articles - You can fetch related posts based on categories later */}
      <div className="max-w-sm bg-white rounded-xl shadow-md p-6 space-y-4">
        <h4 className="text-green-900 font-semibold mb-2">Related Articles</h4>
        <ul className="text-sm text-green-800 list-disc pl-5 space-y-1">
          <li>Mastering Character Development</li>
          <li>Plot Structure Fundamentals</li>
          <li>How to Hook Your Readers</li>
        </ul>
      </div>
    </aside>
  );
};

export default AuthorSidebar;
