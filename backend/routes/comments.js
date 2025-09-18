const express = require("express");
const { body, validationResult } = require("express-validator");
const Comment = require("../models/Comment");
const Post = require("../models/Post");
const { auth } = require("../middleware/auth");

const router = express.Router();

// Get comments for a post
router.get("/post/:postId", async (req, res) => {
  try {
    const postId = req.params.postId;

    // Get all comments for the post with nested replies
    const comments = await Comment.find({ post: postId, parentComment: null })
      .populate("author", "name")
      .populate({
        path: "replies",
        populate: {
          path: "author",
          select: "name",
        },
      })
      .sort({ createdAt: -1 });

    res.json(comments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Create comment
router.post(
  "/",
  auth,
  [
    body("content")
      .trim()
      .notEmpty()
      .withMessage("Comment content is required"),
    body("post").notEmpty().withMessage("Post ID is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }

      const { content, post, parentComment } = req.body;

      // Verify post exists
      const postExists = await Post.findById(post);
      if (!postExists) {
        return res.status(404).json({ message: "Post not found" });
      }

      // If parentComment is provided, verify it exists and belongs to the same post
      if (parentComment) {
        const parentExists = await Comment.findById(parentComment);
        if (!parentExists) {
          return res.status(404).json({ message: "Parent comment not found" });
        }
        if (parentExists.post.toString() !== post) {
          return res
            .status(400)
            .json({ message: "Parent comment does not belong to this post" });
        }
      }

      const comment = new Comment({
        content,
        author: req.user._id,
        post,
        parentComment: parentComment || null,
      });

      await comment.save();

      // If this is a reply, add it to parent's replies array
      if (parentComment) {
        await Comment.findByIdAndUpdate(parentComment, {
          $push: { replies: comment._id },
        });
      }

      // Populate author info
      await comment.populate("author", "name");

      res.status(201).json(comment);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Update comment
router.put(
  "/:id",
  auth,
  [
    body("content")
      .trim()
      .notEmpty()
      .withMessage("Comment content is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ message: errors.array()[0].msg });
      }

      const comment = await Comment.findById(req.params.id);

      if (!comment) {
        return res.status(404).json({ message: "Comment not found" });
      }

      // Check if user owns the comment
      if (comment.author.toString() !== req.user._id.toString()) {
        return res
          .status(403)
          .json({ message: "Not authorized to edit this comment" });
      }

      comment.content = req.body.content;
      await comment.save();
      await comment.populate("author", "name");

      res.json(comment);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Delete comment
router.delete("/:id", auth, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({ message: "Comment not found" });
    }

    // Check if user owns the comment or is admin
    if (
      comment.author.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this comment" });
    }

    // If this comment has replies, delete them too
    if (comment.replies && comment.replies.length > 0) {
      await Comment.deleteMany({ _id: { $in: comment.replies } });
    }

    // If this is a reply, remove it from parent's replies array
    if (comment.parentComment) {
      await Comment.findByIdAndUpdate(comment.parentComment, {
        $pull: { replies: comment._id },
      });
    }

    await Comment.findByIdAndDelete(req.params.id);

    res.json({ message: "Comment deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
