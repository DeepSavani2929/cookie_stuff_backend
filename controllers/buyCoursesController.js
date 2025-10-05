const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const buyCourses = async (req, res) => {
  try {
    const { products } = req.body;
    const userId = req.user.id;

    const amount = products.reduce((total, product) => {
      return total + product.amount * product.quantity;
    }, 0);

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: "usd",
      metadata: {
        userId: userId,
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return res.status(200).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    console.error("Stripe PaymentIntent error:", error);
    return res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = buyCourses;
