import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/dateUtils";
import ReactionButtons from "./ReactionButtons";
import {
  PencilIcon,
  TrashIcon,
  ChatBubbleLeftIcon,
} from "@heroicons/react/24/outline";
import axios from "axios";
import { toast } from "react-toastify";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const PostCard = ({ post, onPostDeleted }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [commentCount, setCommentCount] = useState(0);

  const fetchCommentCount = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/comments/post/${post._id}`);
      // Count all comments including replies
      const totalComments = response.data.reduce((total, comment) => {
        return total + 1 + (comment.replies ? comment.replies.length : 0);
      }, 0);
      setCommentCount(totalComments);
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  }, [post._id]);

  useEffect(() => {
    fetchCommentCount();
  }, [fetchCommentCount]);

  const canEdit = isAuthenticated && user?.id === post.author._id;
  const canDelete =
    isAuthenticated && (user?.id === post.author._id || isAdmin);

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        await axios.delete(`${API_URL}/posts/${post._id}`);
        toast.success("Post deleted successfully");
        if (onPostDeleted) {
          onPostDeleted(post._id);
        }
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to delete post");
      }
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-6 hover:shadow-lg transition-shadow">
      {/* Post Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
            {post.author?.name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{post.author?.name}</h3>
            <p className="text-sm text-gray-500">
              {formatDate(post.createdAt)}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        {(canEdit || canDelete) && (
          <div className="flex space-x-2">
            {canEdit && (
              <button
                onClick={() => navigate(`/edit-post/${post._id}`)}
                className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                title="Edit post"
              >
                <PencilIcon className="h-4 w-4" />
              </button>
            )}
            {canDelete && (
              <button
                onClick={handleDelete}
                className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                title="Delete post"
              >
                <TrashIcon className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Post Content */}
      <Link to={`/posts/${post._id}`} className="block">
        <h2 className="text-xl font-bold text-gray-900 mb-3 hover:text-blue-600 transition-colors">
          {post.title}
        </h2>
        <p className="text-gray-700 mb-4 line-clamp-3">
          {post.content.length > 200
            ? `${post.content.substring(0, 200)}...`
            : post.content}
        </p>
      </Link>

      {/* Post Footer */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <ReactionButtons post={post} />

        <Link
          to={`/posts/${post._id}`}
          className="flex items-center space-x-1 text-gray-500 hover:text-blue-600 transition-colors"
        >
          <ChatBubbleLeftIcon className="h-4 w-4" />
          <span className="text-sm">{commentCount} comments</span>
        </Link>
      </div>
    </div>
  );
};

export default PostCard;
