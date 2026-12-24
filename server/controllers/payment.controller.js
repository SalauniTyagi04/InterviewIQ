import Payment from "../models/payment.model.js";
import User from "../models/user.model.js";
import razorpay from "../services/razorpay.service.js";
import crypto from "crypto"

export const createOrder = async (req,res) => {
    try {
        const {planId, amount, credits} = req.body;
          if (!amount || !credits) {
      return res.status(400).json({ message: "Invalid plan data" });
    }

     const options = {
      amount: amount * 100, // convert to paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    let order
    try {
     order = await razorpay.orders.create(options)
    } catch (error) {
     const providerError = error?.error
     const detail = [
       providerError?.description,
       error?.description,
       error?.message,
     ].find((value) => typeof value === "string" && value.trim())
     const code = providerError?.code || error?.code

     console.error("Razorpay order creation failed", {
      code,
       reason: providerError?.reason,
       statusCode: error?.statusCode,
       detail,
     })

     const authenticationFailed =
      error?.statusCode === 401 ||
      providerError?.reason === "authentication_failed"

     return res.status(502).json({
      message: authenticationFailed
        ? "Razorpay rejected the server credentials. Use a matching RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET from the same account and mode."
        : [code, detail].filter(Boolean).join(": ") || "Razorpay order creation failed. Check gateway configuration and order details.",
     })
    }

    try {
     await Payment.create({
       userId: req.userId,
       planId,
       amount,
       credits,
       razorpayOrderId: order.id,
       status: "created",
     })
    } catch (error) {
     console.error("Failed to save Razorpay order", error.message)
     return res.status(500).json({
       message: "Razorpay created the order, but it could not be saved. Please try again.",
     })
    }

    return res.json(order);

    
    } catch (error) {
     console.error("Failed to prepare Razorpay order", error.message)
     return res.status(500).json({message:"Failed to prepare Razorpay order"})
    }
}


export const verifyPayment = async (req,res) => {
    try {
        const {razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature} = req.body

      const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid payment signature" });
    }

     const payment = await Payment.findOne({
      razorpayOrderId: razorpay_order_id,
    });

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    if (payment.status === "paid") {
      return res.json({ message: "Already processed" });
    }

    // Update payment record
    payment.status = "paid";
    payment.razorpayPaymentId = razorpay_payment_id;
    await payment.save();

    // Add credits to user
    const updatedUser = await User.findByIdAndUpdate(payment.userId, {
      $inc: { credits: payment.credits }
    },{new:true});

    res.json({
      success: true,
      message: "Payment verified and credits added",
      user: updatedUser,
    });

    } catch (error) {
         return res.status(500).json({message:`failed to verify Razorpay payment ${error}`})
    }
}