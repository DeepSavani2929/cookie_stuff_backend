
const mongoose = require("mongoose");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const cart = require("../models/cartSchema.js");
const order = require("../models/orderSchema.js");

const webHookForPayment = async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object;
    const metadata = paymentIntent.metadata;

    if (!metadata || !metadata.userId ) {
      return res.status(400).json({
        success: false,
        message: "Required metadata missing in PaymentIntent",
      });
    }

    const userId = metadata.userId;

    try {

      const cartItems = await cart.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        {
          $lookup: {
            from: "courses",
            localField: "courseId",
            foreignField: "_id",
            as: "courseDetails",
          },
        },
        { $unwind: "$courseDetails" },
        {
          $addFields: {
            courseTitle: "$courseDetails.title",
            originalAmount: "$courseDetails.originalAmount",
            amount: "$courseDetails.amount",
            courseType: "$courseDetails.courseType",
            image: "$courseDetails.image",
            quantity: "$quantity",
          },
        },
        { $project: { courseDetails: 0 } },
      ]);

      if (cartItems.length > 0) {
        const newOrder = new order({
          userId,
          items: cartItems.map((item) => ({
            courseId: item.courseId,
            courseType: item.courseType,
            courseTitle: item.courseTitle,
            image: item.image,
            amount: item.amount,
            originalAmount: item.originalAmount,
            quantity: item.quantity,
          })),
          totalAmount: cartItems.reduce(
            (acc, item) => acc + item.amount * item.quantity,
            0
          ),
          paymentIntentId: paymentIntent.id,
          status: "completed",
        });

        await newOrder.save();
        await cart.deleteMany({ userId });

        return res.status(200).json({
          success: true,
          message: "Order created and cart cleared successfully",
        });
      } else {
        return res.status(400).json({
          success: false,
          message: "No items in cart to create order",
        });
      }
    } catch (err) {
      console.error(err);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  } else {
    res.status(200).send({ received: true });
  }
};

module.exports = webHookForPayment;
