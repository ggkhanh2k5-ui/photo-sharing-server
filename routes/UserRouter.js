const express = require("express");
const mongoose = require("mongoose");
const User = require("../db/userModel");
const router = express.Router();

router.get("/list", async (request, response) => {
  try {
    const users = await User.find({}).select("_id first_name last_name");
    response.status(200).json(users);
  } catch (error) {
    response.status(500).json({ message: error.message });
  }
});

router.get("/:id", async (request, response) => {
  const id = request.params.id;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return response.status(400).json({ message: "Invalid user ID format" });
  }

  try {
    const user = await User.findById(id).select(
      "_id first_name last_name location description occupation"
    );
    if (!user) {
      return response.status(400).json({ message: "User not found" });
    }
    response.status(200).json(user);
  } catch (error) {
    response.status(400).json({ message: "Error fetching user" });
  }
});

module.exports = router;