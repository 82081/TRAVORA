import mongoose from "mongoose";

const travellerSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  age: { type: Number, required: true, min: 1, max: 120 },
  gender: {
    type: String,
    enum: ["Male", "Female", "Other", "Prefer not to say"],
    required: true
  },
  email: { type: String, trim: true, lowercase: true },
  phone: { type: String, trim: true }
}, { _id: true });

const bookingSchema = new mongoose.Schema({
  bookingReference: { type: String, required: true, unique: true },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  travelPackage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "TravelPackage",
    required: true
  },
  travelDate: { type: Date, required: true },
  travellers: {
    type: [travellerSchema],
    validate: {
      validator: value => value.length >= 1 && value.length <= 20,
      message: "A booking must have between 1 and 20 travellers."
    }
  },
  travellerCount: { type: Number, required: true, min: 1, max: 20 },
  totalPrice: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ["pending", "confirmed", "cancelled"],
    default: "pending"
  }
}, { timestamps: true });

bookingSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("Booking", bookingSchema);