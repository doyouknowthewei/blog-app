import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/dateUtils";
import {
  ArrowUturnLeftIcon,
  PencilIcon,
  TrashIcon,
} from "@heroicons/react/24/outline";
import axios from "axios";
import { toast } from "react-toastify";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const Comment = ({ comment, postId, onCommentUpdate, level = 0 }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const [isReplying, setIsReplying] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const [editContent, setEditContent] = useState(comment.content);
  const [replies, setReplies] = useState(comment.replies || []);

  const canEdit = isAuthenticated && user?.id === comment.author._id;
  const canDelete =
    isAuthenticated && (user?.id === comment.author._id || isAdmin);

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim()) return;

    try {
      const response = await axios.post(`${API_URL}/comments`, {
        content: replyContent,
        post: postId,
        parentComment: comment._id,
      });

      setReplies([...replies, response.data]);
      setReplyContent("");
      setIsReplying(false);
      toast.success("Reply added successfully");
      onCommentUpdate();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add reply");
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    if (!editContent.trim()) return;

    try {
      await axios.put(`${API_URL}/comments/${comment._id}`, {
        content: editContent,
      });

      setIsEditing(false);
      toast.success("Comment updated successfully");
      onCommentUpdate();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update comment");
    }
  };

  const handleDelete = async () => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      try {
        await axios.delete(`${API_URL}/comments/${comment._id}`);
        toast.success("Comment deleted successfully");
        onCommentUpdate();
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to delete comment"
        );
      }
    }
  };

  return (
    <div
      className={`${
        level > 0 ? "ml-8 mt-4" : "mb-6"
      } border-l-2 border-gray-100 pl-4`}
    >
      <div className="flex items-start space-x-3">
        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
          {comment.author?.name?.charAt(0).toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            <span className="font-semibold text-gray-900">
              {comment.author?.name}
            </span>
            <span className="text-sm text-gray-500">
              {formatDate(comment.createdAt)}
            </span>
          </div>

          {isEditing ? (
            <form onSubmit={handleEdit} className="mb-3">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="3"
                required
              />
              <div className="flex space-x-2 mt-2">
                <button
                  type="submit"
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setEditContent(comment.content);
                  }}
                  className="px-3 py-1 text-sm bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <p className="text-gray-700 mb-3">{comment.content}</p>
          )}

          <div className="flex items-center space-x-4">
            {isAuthenticated && level < 3 && (
              <button
                onClick={() => setIsReplying(!isReplying)}
                className="flex items-center space-x-1 text-sm text-gray-500 hover:text-blue-600"
              >
                <ArrowUturnLeftIcon className="h-4 w-4" />
                <span>Reply</span>
              </button>
            )}

            {canEdit && (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center space-x-1 text-sm text-gray-500 hover:text-blue-600"
              >
                <PencilIcon className="h-4 w-4" />
                <span>Edit</span>
              </button>
            )}

            {canDelete && (
              <button
                onClick={handleDelete}
                className="flex items-center space-x-1 text-sm text-gray-500 hover:text-red-600"
              >
                <TrashIcon className="h-4 w-4" />
                <span>Delete</span>
              </button>
            )}
          </div>

          {isReplying && (
            <form onSubmit={handleReply} className="mt-3">
              <textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Write a reply..."
                className="w-full p-2 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="2"
                required
              />
              <div className="flex space-x-2 mt-2">
                <button
                  type="submit"
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Reply
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsReplying(false);
                    setReplyContent("");
                  }}
                  className="px-3 py-1 text-sm bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Render replies */}
      {replies.map((reply) => (
        <Comment
          key={reply._id}
          comment={reply}
          postId={postId}
          onCommentUpdate={onCommentUpdate}
          level={level + 1}
        />
      ))}
    </div>
  );
};

const CommentSection = ({ postId }) => {
  const { isAuthenticated } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchComments = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/comments/post/${postId}`);
      setComments(response.data);
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
    setLoading(false);
  }, [postId]);

  useEffect(() => {
    fetchComments();
  }, [fetchComments]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const response = await axios.post(`${API_URL}/comments`, {
        content: newComment,
        post: postId,
      });

      setComments([response.data, ...comments]);
      setNewComment("");
      toast.success("Comment added successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add comment");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <h3 className="text-xl font-semibold mb-6">
        Comments ({comments.length})
      </h3>

      {/* Add Comment Form */}
      {isAuthenticated ? (
        <form onSubmit={handleAddComment} className="mb-8">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="w-full p-4 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows="4"
            required
          />
          <div className="mt-3">
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Add Comment
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-8 p-4 bg-gray-100 rounded-md text-center">
          <p className="text-gray-600">Please log in to add comments.</p>
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-6">
        {comments.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          comments.map((comment) => (
            <Comment
              key={comment._id}
              comment={comment}
              postId={postId}
              onCommentUpdate={fetchComments}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default CommentSection;
