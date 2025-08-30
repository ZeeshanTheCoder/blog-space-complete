import mongoose from "mongoose";

const postViewSchema = new mongoose.Schema({
  post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // optional, null if guest
  ipAddress: { type: String }, // for tracking guest views
  viewedAt: { type: Date, default: Date.now }
});

export default mongoose.models.PostView || mongoose.model('PostView', postViewSchema);
