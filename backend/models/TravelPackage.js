import mongoose from "mongoose";

const travelPackageSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 150
  },
  destination: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Destination",
    required: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 5000
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  durationDays: {
    type: Number,
    required: true,
    min: 1
  },
  category: {
    type: String,
    enum: ["Adventure", "Beach", "Cultural", "Luxury", "Family", "Honeymoon", "Nature"],
    default: "Nature"
  },
  image: {
    type: String,
    default: ""
  },
  itinerary: [{
    day: Number,
    title: String,
    description: String
  }],
  inclusions: [{
    type: String
  }],
  availableSeats: {
    type: Number,
    default: 20,
    min: 0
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

travelPackageSchema.index({ title: "text", description: "text" });

export default mongoose.model("TravelPackage", travelPackageSchema);