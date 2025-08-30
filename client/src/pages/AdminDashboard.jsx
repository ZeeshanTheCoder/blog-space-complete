import React, { useState, useEffect } from "react";
import AdminSidebar from "../components/AdminSidebar";
import AdminNavbar from "../components/AdminNavbar";
import DashboardOverview from "../components/DashboardOverview";
import PostsOverview from "../components/PostsOverview";
import UsersOverview from "../components/UsersOverview";
import CategoriesOverview from "../components/CategoriesOverview";
import CommentsOverview from "../components/CommentsOverview";
import AnalyticsOverview from "../components/AnalyticsOverview";
import SettingsOverview from "../components/SettingsOverview";

const AdminDashboard = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeComponent, setActiveComponent] = useState("Dashboard");

  // Load saved component on first render
  useEffect(() => {
    const savedComponent = localStorage.getItem("activeComponent");
    if (savedComponent) {
      setActiveComponent(savedComponent);
    }
  }, []);

  const toggleSidebar = () => setIsSidebarOpen((prev) => !prev);
  const closeSidebar = () => setIsSidebarOpen(false);

  // Function to handle menu item clicks
  const handleMenuItemClick = (componentName) => {
    setActiveComponent(componentName);
    localStorage.setItem("activeComponent", componentName); // Save state
    closeSidebar();
  };

  // Render the appropriate component based on activeComponent state
  const renderComponent = () => {
    switch (activeComponent) {
      case "Dashboard":
        return <DashboardOverview onNavigate={handleMenuItemClick} />;
      case "Posts":
        return <PostsOverview />;
      case "Users":
        return <UsersOverview />;
      case "Categories":
        return <CategoriesOverview />;
      case "Comments":
        return <CommentsOverview />;
      case "Analytics":
        return <AnalyticsOverview />;
      case "Settings":
        return <SettingsOverview />;
      default:
        return <DashboardOverview onNavigate={handleMenuItemClick} />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <AdminSidebar
        isOpen={isSidebarOpen}
        closeSidebar={closeSidebar}
        activeComponent={activeComponent}
        onMenuItemClick={handleMenuItemClick}
      />

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 z-40 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        <AdminNavbar toggleSidebar={toggleSidebar} />
        <main className="flex-1 overflow-auto p-4 bg-gray-50">
          {renderComponent()}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
