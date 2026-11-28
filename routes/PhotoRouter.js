const express = require("express");
const mongoose = require("mongoose");
const Photo = require("../db/photoModel");
const User = require("../db/userModel");
const router = express.Router();

router.get("/photosOfUser/:id", async (request, response) => {
  const id = request.params.id;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user ID format" });
  }

  try {
    const user = await User.findById(id);
    if (!user) {
      return response.status(400).json({ message: "User not found" });
    }

    const photos = await Photo.find({ user_id: id })
      .select("_id user_id comments file_name date_time")
      .lean();

    const formattedPhotos = await Promise.all(
      photos.map(async (photo) => {
        const formattedComments = await Promise.all(
          (photo.comments || []).map(async (comment) => {
            const commentUser = await User.findById(comment.user_id)
              .select("_id first_name last_name")
              .lean();
            return {
              _id: comment._id,
              comment: comment.comment,
              date_time: comment.date_time,
              user: commentUser || null,
            };
          })
        );

        return {
          _id: photo._id,
          user_id: photo.user_id,
          file_name: photo.file_name,
          date_time: photo.date_time,
          comments: formattedComments,
        };
      })
    );

    response.status(200).json(formattedPhotos);
  } catch (error) {
    response.status(400).json({ message: "Error fetching photos" });
  }
});

module.exports = router;