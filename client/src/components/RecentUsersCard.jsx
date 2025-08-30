import React, { useEffect, useState } from "react";
import { HiOutlineDotsHorizontal } from "react-icons/hi";
import api from "../api/api";

const RecentUsersCard = ({ onNavigate }) => {
  const [users, setUsers] = useState([]);

  const extractArray = (data) => {
    if (!data) return [];
    if (Array.isArray(data)) return data;
    if (Array.isArray(data.users)) return data.users;
    if (Array.isArray(data.items)) return data.items;
    if (Array.isArray(data.results)) return data.results;
    return [];
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const token = localStorage.getItem("token") || "";

        const res = await api.get("/admin/users", {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          withCredentials: true,
        });

        const dataArray = extractArray(res.data);
        setUsers(dataArray);
      } catch (error) {
        console.error("Error fetching users:", error);
        setUsers([]);
      }
    };

    fetchUsers();
  }, []);

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4">
        <h2 className="text-primary text-lg font-medium">Recent Users</h2>
        <HiOutlineDotsHorizontal className="text-gray-500 text-xl cursor-pointer" />
      </div>

      {/* Table Header */}
      <div className="flex justify-between px-6 py-2 bg-[#F9FAFB] text-gray-500 text-[12px] font-semibold">
        <div className="w-1/3">USER</div>
        <div className="w-1/3">EMAIL</div>
        <div className="w-1/3 text-right">ROLE</div>
      </div>

      {/* Table Rows */}
      <div className="flex-grow overflow-auto">
        {users && users.length > 0 ? (
          users.slice(0, 5).map((u, index) => {
            const name = u.name || u.fullName || "Unknown";
            const email = u.email || "—";
            const role = u.role || "Reader";
            const joined = u.createdAt
              ? new Date(u.createdAt).toLocaleDateString()
              : "—";

            return (
              <div
                key={u._id || index}
                className="flex justify-between px-6 py-4 border-b border-gray-100 items-center text-sm"
              >
                {/* User with icon, name and joined date */}
                <div className="flex items-center space-x-3 text-green-800 w-1/3">
                  <div className="bg-secondary rounded-full p-3">
                    <img
                      src="/assets/icons/users-vector.png"
                      className="invert"
                      alt=""
                    />
                  </div>
                  <div>
                    <p className="text-[#111827] font-[14px]">{name}</p>
                    <p className="text-xs text-gray-500">Joined {joined}</p>
                  </div>
                </div>

                {/* Email */}
                <div className="text-gray-700 w-1/3">{email}</div>

                {/* Role */}
                <div className="w-1/3 text-right">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                      role === "Author"
                        ? "bg-blue-200 text-blue-800"
                        : "bg-gray-200 text-gray-800"
                    }`}
                  >
                    {role}
                  </span>
                </div>
              </div>
            );
          })
        ) : (
          <p className="text-center py-4 text-gray-500">No users found</p>
        )}
      </div>

      {/* View All Users */}
      <div
        className="bg-[#F9FAFB] text-secondary text-sm py-3 px-7 rounded-b-xl cursor-pointer hover:underline mt-auto"
        onClick={() => onNavigate && onNavigate("Users")}
      >
        View All Users
      </div>
    </div>
  );
};

export default RecentUsersCard;
