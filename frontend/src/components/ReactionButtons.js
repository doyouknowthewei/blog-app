import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const reactionEmojis = {
  like: "👍",
  love: "❤️",
  laugh: "😂",
  angry: "😠",
  sad: "😢",
};

const ReactionButtons = ({ post }) => {
  const { isAuthenticated } = useAuth();
  const [reactionCounts, setReactionCounts] = useState(
    post.reactionCounts || {}
  );
  const [userReaction, setUserReaction] = useState(null);

  const fetchUserReaction = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/reactions/${post._id}/user`);
      setUserReaction(response.data.userReaction);
      setReactionCounts(response.data.reactionCounts);
    } catch (error) {
      console.error("Error fetching user reaction:", error);
    }
  }, [post._id]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUserReaction();
    }
  }, [fetchUserReaction, isAuthenticated]);

  const handleReaction = async (type) => {
    if (!isAuthenticated) return;

    try {
      if (userReaction === type) {
        // Remove reaction
        await axios.delete(`${API_URL}/reactions/${post._id}`);
        setUserReaction(null);
      } else {
        // Add or update reaction
        const response = await axios.post(`${API_URL}/reactions/${post._id}`, {
          type,
        });
        setUserReaction(type);
        setReactionCounts(response.data.reactionCounts);
      }
    } catch (error) {
      console.error("Error handling reaction:", error);
    }
  };

  return (
    <div className="flex items-center space-x-2">
      {Object.entries(reactionEmojis).map(([type, emoji]) => {
        const count = reactionCounts[type] || 0;
        const isActive = userReaction === type;

        return (
          <button
            key={type}
            onClick={() => handleReaction(type)}
            disabled={!isAuthenticated}
            className={`reaction-button ${type} ${isActive ? "active" : ""} ${
              !isAuthenticated ? "opacity-50 cursor-not-allowed" : ""
            }`}
            title={isAuthenticated ? `React with ${type}` : "Login to react"}
          >
            <span className="mr-1">{emoji}</span>
            {count > 0 && <span>{count}</span>}
          </button>
        );
      })}
    </div>
  );
};

export default ReactionButtons;
