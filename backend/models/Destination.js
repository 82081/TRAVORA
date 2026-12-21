import mongoose from "mongoose";

const destinationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  country: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 3000
  },
  image: {
    type: String,
    default: ""
  },
  region: {
    type: String,
    default: ""
  },
  bestTimeToVisit: {
    type: String,
    default: ""
  },
  featured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

destinationSchema.index({ name: "text", country: "text", description: "text" });

export default mongoose.model("Destination", destinationSchema);