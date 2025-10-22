import nodemailer from 'nodemailer';
import twilio from 'twilio';

// Email transporter (optional)
let transporter = null;
try {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  } else {
    console.log('SMTP credentials not configured, email functionality will be simulated');
  }
} catch (error) {
  console.error('Error initializing email transporter:', error);
}

// Twilio client (optional)
let twilioClient = null;
try {
  if (process.env.TWILIO_ACCOUNT_SID?.startsWith('AC') && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  } else {
    console.log('Twilio credentials not configured, SMS functionality will be simulated');
  }
} catch (error) {
  console.error('Error initializing Twilio client:', error);
}

// Send email
export const sendEmail = async (to, subject, html) => {
  try {
    if (!transporter) {
      console.log('Email notification (SMTP not configured):', { to, subject, html });
      return;
    }

    const mailOptions = {
      from: `KaamDhanda <${process.env.SMTP_USER}>`,
      to,
      subject,
      html
    };

    await transporter.sendMail(mailOptions);
  } catch (error) {
    console.error('Email send error:', error);
    console.log('Email would have been sent:', { to, subject, html });
  }
};

// Send SMS
export const sendSMS = async (to, message) => {
  try {
    if (!twilioClient) {
      console.log('SMS notification (Twilio not configured):', { to, message });
      return;
    }
    await twilioClient.messages.create({
      body: message,
      to,
      from: process.env.TWILIO_PHONE_NUMBER
    });
  } catch (error) {
    console.error('SMS send error:', error);
    console.log('SMS would have been sent:', { to, message });
  }
};

// Generate OTP
export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Email templates
export const emailTemplates = {
  verifyEmail: (token) => ({
    subject: 'Verify Your Email - KaamDhanda',
    html: `
      <h1>Welcome to KaamDhanda!</h1>
      <p>Please click the link below to verify your email address:</p>
      <a href="${process.env.FRONTEND_URL}/verify-email/${token}">Verify Email</a>
      <p>This link will expire in 24 hours.</p>
    `
  }),
  
  resetPassword: (token) => ({
    subject: 'Reset Your Password - KaamDhanda',
    html: `
      <h1>Reset Your Password</h1>
      <p>You requested to reset your password. Click the link below to set a new password:</p>
      <a href="${process.env.FRONTEND_URL}/reset-password/${token}">Reset Password</a>
      <p>This link will expire in 1 hour.</p>
      <p>If you didn't request this, please ignore this email.</p>
    `
  }),

  phoneVerification: (otp) => ({
    subject: 'Phone Verification Code - KaamDhanda',
    html: `
      <h1>Phone Verification Code</h1>
      <p>Your verification code is: <strong>${otp}</strong></p>
      <p>This code will expire in 10 minutes.</p>
    `
  })
};