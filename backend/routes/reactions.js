const express = require("express");
const Post = require("../models/Post");
const { auth } = require("../middleware/auth");

const router = express.Router();

// Add or update reaction
router.post("/:postId", auth, async (req, res) => {
  try {
    const { type } = req.body;
    const postId = req.params.postId;
    const userId = req.user._id;

    // Validate reaction type
    const validTypes = ["like", "love", "laugh", "angry", "sad"];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ message: "Invalid reaction type" });
    }

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Check if user already has a reaction on this post
    const existingReactionIndex = post.reactions.findIndex(
      (reaction) => reaction.user.toString() === userId.toString()
    );

    if (existingReactionIndex !== -1) {
      // Remove old reaction from counts
      const oldType = post.reactions[existingReactionIndex].type;
      post.reactionCounts[oldType] = Math.max(
        0,
        post.reactionCounts[oldType] - 1
      );

      // Update reaction type
      post.reactions[existingReactionIndex].type = type;
    } else {
      // Add new reaction
      post.reactions.push({ user: userId, type });
    }

    // Update reaction counts
    post.reactionCounts[type] = post.reactionCounts[type] + 1;

    await post.save();

    res.json({
      message: "Reaction updated successfully",
      reactionCounts: post.reactionCounts,
      userReaction: type,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Remove reaction
router.delete("/:postId", auth, async (req, res) => {
  try {
    const postId = req.params.postId;
    const userId = req.user._id;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Find and remove user's reaction
    const reactionIndex = post.reactions.findIndex(
      (reaction) => reaction.user.toString() === userId.toString()
    );

    if (reactionIndex === -1) {
      return res.status(400).json({ message: "No reaction found to remove" });
    }

    const reactionType = post.reactions[reactionIndex].type;

    // Remove reaction
    post.reactions.splice(reactionIndex, 1);

    // Update counts
    post.reactionCounts[reactionType] = Math.max(
      0,
      post.reactionCounts[reactionType] - 1
    );

    await post.save();

    res.json({
      message: "Reaction removed successfully",
      reactionCounts: post.reactionCounts,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get user's reaction on a post
router.get("/:postId/user", auth, async (req, res) => {
  try {
    const postId = req.params.postId;
    const userId = req.user._id;

    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const userReaction = post.reactions.find(
      (reaction) => reaction.user.toString() === userId.toString()
    );

    res.json({
      userReaction: userReaction ? userReaction.type : null,
      reactionCounts: post.reactionCounts,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
