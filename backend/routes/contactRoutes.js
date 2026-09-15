const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { sendContactConfirmationEmail } = require('../services/emailService');

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit each IP to 10 submissions per 15 minutes
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many contact inquiries submitted from this IP. Please wait 15 minutes before sending another inquiry.',
  },
});

// POST /api/v1/contact
router.post('/', contactLimiter, async (req, res, next) => {
  try {
    const { fullName, email, companyName, message } = req.body;

    if (!fullName || !email || !message) {
      return res.status(400).json({
        status: 'error',
        message: 'Full Name, Work Email, and Message are required.',
      });
    }

    if (message.length > 5000) {
      return res.status(400).json({
        status: 'error',
        message: 'Message length exceeds maximum allowed limit of 5000 characters.',
      });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a valid email address.',
      });
    }

    const ticketId = `INQ-${Date.now().toString(36).toUpperCase()}`;

    console.log(`📩 [CONTACT INQUIRY RECEIVED] [Ticket #${ticketId}] From: ${fullName} (${email}), Company: ${companyName || 'N/A'}, Message: ${message.slice(0, 100)}...`);

    // Asynchronously dispatch confirmation email to user & admin inbox
    sendContactConfirmationEmail({
      fullName,
      email,
      companyName,
      message,
      ticketId,
    }).catch((err) => console.warn('⚠️ Email delivery notice for contact inquiry:', err.message));

    return res.status(200).json({
      status: 'success',
      message: 'Thank you for reaching out! Your inquiry has been submitted successfully. A confirmation has been sent to your email.',
      data: {
        ticketId,
        submittedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
