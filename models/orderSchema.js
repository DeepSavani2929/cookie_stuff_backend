const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
      required: true,
    },
    items: [
      {
        courseId: {
          type: mongoose.Schema.Types.ObjectId,
          required: true,
          ref: "courses",
        },
        courseType: {
          type: String,
          enum: ["Features", "Recipes", "Healthy"],
        },
        courseTitle: { type: String, required: true },
        image: { type: String },
        amount: { type: Number, required: true },
        originalAmount: { type: Number },
        quantity: { type: Number, default: 1 },
      },
    ],
    totalAmount: { type: Number, required: true },
    paymentIntentId: { type: String },
    status: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "completed",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);
