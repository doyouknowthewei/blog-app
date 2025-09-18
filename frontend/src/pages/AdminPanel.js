import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { formatDate } from "../utils/dateUtils";
import {
  UserIcon,
  DocumentTextIcon,
  ShieldExclamationIcon,
  CheckCircleIcon,
  EyeIcon,
  TrashIcon,
  ChartBarIcon,
} from "@heroicons/react/24/outline";
import axios from "axios";
import { toast } from "react-toastify";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const AdminPanel = () => {
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    fetchUsers();
    fetchPosts();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${API_URL}/users/admin/users`);
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
      toast.error("Failed to fetch users");
    }
  };

  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${API_URL}/posts`);
      setPosts(response.data);
    } catch (error) {
      console.error("Error fetching posts:", error);
      toast.error("Failed to fetch posts");
    }
    setLoading(false);
  };

  const handleToggleBan = async (userId, userName) => {
    const user = users.find((u) => u._id === userId);
    const action = user.isActive ? "ban" : "unban";

    if (window.confirm(`Are you sure you want to ${action} ${userName}?`)) {
      try {
        const response = await axios.put(
          `${API_URL}/users/admin/users/${userId}/toggle-ban`
        );
        toast.success(response.data.message);
        fetchUsers(); // Refresh users list
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to update user status"
        );
      }
    }
  };

  const handleDeletePost = async (postId, postTitle) => {
    if (
      window.confirm(`Are you sure you want to delete the post "${postTitle}"?`)
    ) {
      try {
        await axios.delete(`${API_URL}/posts/${postId}`);
        toast.success("Post deleted successfully");
        fetchPosts(); // Refresh posts list
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to delete post");
      }
    }
  };

  // Filter functions
  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === "all" || user.role === filterRole;
    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "active" && user.isActive) ||
      (filterStatus === "banned" && !user.isActive);

    return matchesSearch && matchesRole && matchesStatus;
  });

  const filteredPosts = posts.filter(
    (post) =>
      post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      post.author?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Statistics
  const stats = {
    totalUsers: users.length,
    totalPosts: posts.length,
    bannedUsers: users.filter((user) => !user.isActive).length,
    activeUsers: users.filter((user) => user.isActive).length,
    adminUsers: users.filter((user) => user.role === "admin").length,
    totalReactions: posts.reduce((total, post) => {
      return (
        total +
        Object.values(post.reactionCounts || {}).reduce(
          (sum, count) => sum + count,
          0
        )
      );
    }, 0),
    recentPosts: posts.filter((post) => {
      const postDate = new Date(post.createdAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return postDate >= weekAgo;
    }).length,
    recentUsers: users.filter((user) => {
      const userDate = new Date(user.createdAt);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return userDate >= weekAgo;
    }).length,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-gray-600 mt-2">
          Manage users, content, and monitor platform activity
        </p>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === "dashboard"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <ChartBarIcon className="h-5 w-5 inline mr-2" />
              Dashboard
            </button>
            <button
              onClick={() => setActiveTab("users")}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === "users"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <UserIcon className="h-5 w-5 inline mr-2" />
              Users ({users.length})
            </button>
            <button
              onClick={() => setActiveTab("posts")}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === "posts"
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <DocumentTextIcon className="h-5 w-5 inline mr-2" />
              Posts ({posts.length})
            </button>
          </nav>
        </div>
      </div>

      {/* Dashboard Tab */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          {/* Main Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <UserIcon className="h-8 w-8 text-blue-500" />
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Total Users
                  </h3>
                  <p className="text-3xl font-bold text-blue-600">
                    {stats.totalUsers}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {stats.recentUsers} new this week
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <DocumentTextIcon className="h-8 w-8 text-green-500" />
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Total Posts
                  </h3>
                  <p className="text-3xl font-bold text-green-600">
                    {stats.totalPosts}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {stats.recentPosts} new this week
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <CheckCircleIcon className="h-8 w-8 text-purple-500" />
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Active Users
                  </h3>
                  <p className="text-3xl font-bold text-purple-600">
                    {stats.activeUsers}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {stats.adminUsers} admins
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex items-center">
                <ShieldExclamationIcon className="h-8 w-8 text-red-500" />
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Banned Users
                  </h3>
                  <p className="text-3xl font-bold text-red-600">
                    {stats.bannedUsers}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {((stats.bannedUsers / stats.totalUsers) * 100).toFixed(1)}%
                    of total
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Platform Activity
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Reactions</span>
                  <span className="text-lg font-bold text-blue-600">
                    {stats.totalReactions}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">
                    Average Reactions per Post
                  </span>
                  <span className="text-lg font-bold text-green-600">
                    {stats.totalPosts > 0
                      ? (stats.totalReactions / stats.totalPosts).toFixed(1)
                      : 0}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Posts this Week</span>
                  <span className="text-lg font-bold text-purple-600">
                    {stats.recentPosts}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">New Users this Week</span>
                  <span className="text-lg font-bold text-orange-600">
                    {stats.recentUsers}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                User Distribution
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Active Users</span>
                    <span className="text-sm font-medium">
                      {stats.activeUsers}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{
                        width: `${
                          (stats.activeUsers / stats.totalUsers) * 100
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Admin Users</span>
                    <span className="text-sm font-medium">
                      {stats.adminUsers}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full"
                      style={{
                        width: `${
                          (stats.adminUsers / stats.totalUsers) * 100
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-gray-600">Banned Users</span>
                    <span className="text-sm font-medium">
                      {stats.bannedUsers}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-red-600 h-2 rounded-full"
                      style={{
                        width: `${
                          (stats.bannedUsers / stats.totalUsers) * 100
                        }%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Recent Posts
              </h3>
              <div className="space-y-4">
                {posts.slice(0, 5).map((post) => (
                  <div
                    key={post._id}
                    className="flex items-center justify-between border-b border-gray-100 pb-3"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {post.title}
                      </p>
                      <p className="text-sm text-gray-500">
                        by {post.author?.name}
                      </p>
                    </div>
                    <div className="text-sm text-gray-500 ml-4">
                      {formatDate(post.createdAt)}
                    </div>
                  </div>
                ))}
                {posts.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No posts yet</p>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Recent Users
              </h3>
              <div className="space-y-4">
                {users.slice(0, 5).map((user) => (
                  <div
                    key={user._id}
                    className="flex items-center justify-between border-b border-gray-100 pb-3"
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">
                          {user.name}
                        </p>
                        <p className="text-sm text-gray-500">{user.role}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span
                        className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${
                          user.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {user.isActive ? "Active" : "Banned"}
                      </span>
                    </div>
                  </div>
                ))}
                {users.length === 0 && (
                  <p className="text-gray-500 text-center py-4">No users yet</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === "users" && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <h2 className="text-xl font-semibold text-gray-900">
                User Management
              </h2>

              {/* Search and Filter Controls */}
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4 w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <select
                  value={filterRole}
                  onChange={(e) => setFilterRole(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Roles</option>
                  <option value="user">Users</option>
                  <option value="admin">Admins</option>
                </select>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="active">Active</option>
                  <option value="banned">Banned</option>
                </select>
              </div>
            </div>
          </div>

          <div className="p-6">
            {filteredUsers.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                {searchTerm || filterRole !== "all" || filterStatus !== "all"
                  ? "No users match your search criteria"
                  : "No users found"}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        User
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Joined
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Posts
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredUsers.map((user) => {
                      const userPosts = posts.filter(
                        (post) => post.author?._id === user._id
                      );
                      return (
                        <tr key={user._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                                {user.name.charAt(0).toUpperCase()}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {user.name}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {user.email}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                user.role === "admin"
                                  ? "bg-purple-100 text-purple-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {user.role === "admin" ? "Administrator" : "User"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-1 text-xs font-semibold rounded-full ${
                                user.isActive
                                  ? "bg-green-100 text-green-800"
                                  : "bg-red-100 text-red-800"
                              }`}
                            >
                              {user.isActive ? (
                                <>
                                  <CheckCircleIcon className="h-3 w-3 mr-1" />
                                  Active
                                </>
                              ) : (
                                <>
                                  <ShieldExclamationIcon className="h-3 w-3 mr-1" />
                                  Banned
                                </>
                              )}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {formatDate(user.createdAt)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {userPosts.length} posts
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                            {user.role !== "admin" && (
                              <button
                                onClick={() =>
                                  handleToggleBan(user._id, user.name)
                                }
                                className={`px-3 py-1 rounded-md text-sm transition-colors ${
                                  user.isActive
                                    ? "bg-red-100 text-red-800 hover:bg-red-200"
                                    : "bg-green-100 text-green-800 hover:bg-green-200"
                                }`}
                              >
                                {user.isActive ? "Ban User" : "Unban User"}
                              </button>
                            )}
                            {userPosts.length > 0 && (
                              <button
                                onClick={() => {
                                  // Filter posts to show only this user's posts
                                  setActiveTab("posts");
                                  setSearchTerm(user.name);
                                }}
                                className="px-3 py-1 bg-blue-100 text-blue-800 hover:bg-blue-200 rounded-md text-sm transition-colors"
                              >
                                <EyeIcon className="h-4 w-4 inline mr-1" />
                                View Posts
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Posts Tab */}
      {activeTab === "posts" && (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <h2 className="text-xl font-semibold text-gray-900">
                Post Management
              </h2>

              {/* Search Control */}
              <div className="w-full sm:w-auto">
                <input
                  type="text"
                  placeholder="Search posts by title, content, or author..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full sm:w-80 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          <div className="p-6">
            {filteredPosts.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                {searchTerm
                  ? "No posts match your search criteria"
                  : "No posts found"}
              </p>
            ) : (
              <div className="space-y-6">
                {filteredPosts.map((post) => {
                  const totalReactions = Object.values(
                    post.reactionCounts || {}
                  ).reduce((sum, count) => sum + count, 0);
                  return (
                    <div
                      key={post._id}
                      className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-3">
                            <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                              {post.author?.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <span className="font-medium text-gray-900">
                                {post.author?.name}
                              </span>
                              <span className="text-gray-500 text-sm ml-2">
                                {formatDate(post.createdAt)}
                              </span>
                            </div>
                          </div>

                          <h3 className="text-lg font-semibold text-gray-900 mb-2 hover:text-blue-600">
                            <Link
                              to={`/posts/${post._id}`}
                              className="hover:underline"
                            >
                              {post.title}
                            </Link>
                          </h3>

                          <p className="text-gray-700 line-clamp-3 mb-4">
                            {post.content.length > 300
                              ? `${post.content.substring(0, 300)}...`
                              : post.content}
                          </p>

                          <div className="flex items-center space-x-6 text-sm text-gray-500">
                            <span className="flex items-center">
                              <span className="mr-1">👍</span>
                              {totalReactions} reactions
                            </span>
                            <span>{post.content.length} characters</span>
                            <Link
                              to={`/posts/${post._id}`}
                              className="text-blue-600 hover:text-blue-800 flex items-center"
                            >
                              <EyeIcon className="h-4 w-4 mr-1" />
                              View Post
                            </Link>
                          </div>
                        </div>

                        <div className="ml-6 flex-shrink-0">
                          <button
                            onClick={() =>
                              handleDeletePost(post._id, post.title)
                            }
                            className="flex items-center px-3 py-2 bg-red-100 text-red-800 rounded-md hover:bg-red-200 transition-colors"
                          >
                            <TrashIcon className="h-4 w-4 mr-1" />
                            Delete Post
                          </button>
                        </div>
                      </div>

                      {/* Post reactions breakdown */}
                      {totalReactions > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-100">
                          <div className="flex items-center space-x-4 text-sm">
                            <span className="text-gray-600 font-medium">
                              Reactions:
                            </span>
                            {post.reactionCounts?.like > 0 && (
                              <span>👍 {post.reactionCounts.like}</span>
                            )}
                            {post.reactionCounts?.love > 0 && (
                              <span>❤️ {post.reactionCounts.love}</span>
                            )}
                            {post.reactionCounts?.laugh > 0 && (
                              <span>😂 {post.reactionCounts.laugh}</span>
                            )}
                            {post.reactionCounts?.angry > 0 && (
                              <span>😠 {post.reactionCounts.angry}</span>
                            )}
                            {post.reactionCounts?.sad > 0 && (
                              <span>😢 {post.reactionCounts.sad}</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
