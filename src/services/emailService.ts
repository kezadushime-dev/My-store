import nodemailer from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export const sendEmail = async (options: EmailOptions): Promise<boolean> => {
  try {
    console.log('=== EMAIL DEBUG ===');
    console.log('EMAIL_USER:', process.env.EMAIL_USER);
    console.log('EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD);
    console.log('EMAIL_HOST:', process.env.EMAIL_HOST);
    console.log('EMAIL_PORT:', process.env.EMAIL_PORT);
    
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
      console.log('Email service not configured - skipping email send');
      return false;
    }

    console.log('Attempting to send email to:', options.to);
    
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      },
      tls: {
        rejectUnauthorized: false
      }
    });
    
    const result = await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to: options.to,
      subject: options.subject,
      html: options.html
    });

    console.log(`Email sent successfully to ${options.to}`, result.messageId);
    return true;
  } catch (error: any) {
    console.error('Email sending failed:', error.message);
    console.error('Full error:', error);
    return false;
  }
};

// Email templates
export const emailTemplates = {
  welcome: (username: string) => ({
    subject: 'Welcome to Our E-Commerce Platform! 🎉',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { display: inline-block; padding: 10px 20px; background: #4CAF50; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #777; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Our E-Commerce Platform! 🎉</h1>
          </div>
          <div class="content">
            <h2>Hi ${username},</h2>
            <p>We're excited to have you join us! Your account is now active, and you can start exploring right away.</p>
            <p>👉 <a href="${process.env.FRONTEND_URL}/login" class="button">Get Started</a></p>
            <p>If you have any questions, our support team is here to help.</p>
          </div>
          <div class="footer">
            <p>Cheers,<br>The E-Commerce Team</p>
            <p>© 2024 E-Commerce Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  passwordReset: (username: string, resetToken: string) => ({
    subject: 'Password Reset Request 🔒',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #FF5722; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .button { display: inline-block; padding: 10px 20px; background: #FF5722; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .warning { background: #fff3cd; padding: 10px; border-left: 4px solid #ffc107; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #777; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Password Reset Request</h1>
          </div>
          <div class="content">
            <h2>Hi ${username},</h2>
            <p>We received a request to reset your password. Click the link below to set a new one:</p>
            <p>🔒 <a href="${process.env.FRONTEND_URL}/reset-password?token=${resetToken}" class="button">Reset Password</a></p>
            <div class="warning">
              <strong>Security Notice:</strong>
              <p>This link will expire in 1 hour. If you didn't request this, you can safely ignore this email.</p>
            </div>
          </div>
          <div class="footer">
            <p>Thanks,<br>The E-Commerce Team</p>
            <p>© 2024 E-Commerce Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  passwordChanged: (username: string) => ({
    subject: 'Password Successfully Changed',
    html: `
      <!DOCTYPE html>
      <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2>Hi ${username},</h2>
          <p>Your password has been successfully changed.</p>
          <p>If you didn't make this change, please contact support immediately.</p>
          <p>Best regards,<br>The E-Commerce Team</p>
        </div>
      </body>
      </html>
    `
  }),

  orderPlaced: (username: string, orderNumber: string, totalAmount: number) => ({
    subject: `Order Confirmation - ${orderNumber} 🎉`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2196F3; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .order-details { background: white; padding: 15px; margin: 20px 0; border-radius: 5px; }
          .footer { text-align: center; padding: 20px; color: #777; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Order Confirmed! 🎉</h1>
          </div>
          <div class="content">
            <h2>Hi ${username},</h2>
            <p>Thank you for your purchase! Here are your order details:</p>
            <div class="order-details">
              <p><strong>Order Number:</strong> ${orderNumber}</p>
              <p><strong>Total:</strong> $${totalAmount.toFixed(2)}</p>
              <p><strong>Status:</strong> Processing</p>
            </div>
            <p>You can track your order here: <a href="${process.env.FRONTEND_URL}/orders/${orderNumber}">Track Order</a></p>
          </div>
          <div class="footer">
            <p>We appreciate your trust,<br>The E-Commerce Team</p>
            <p>© 2024 E-Commerce Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  orderStatusUpdate: (username: string, orderNumber: string, status: string) => ({
    subject: `Order Update - ${orderNumber}`,
    html: `
      <!DOCTYPE html>
      <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2>Hi ${username},</h2>
          <p>Your order status has been updated.</p>
          <p><strong>Order Number:</strong> ${orderNumber}</p>
          <p><strong>New Status:</strong> ${status}</p>
          <p>Thank you for shopping with us!</p>
          <p>Best regards,<br>The E-Commerce Team</p>
        </div>
      </body>
      </html>
    `
  }),

  loginNotification: (username: string, loginTime: string) => ({
    subject: 'Login Notification 🔔',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #FF9800; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .info-box { background: #e3f2fd; padding: 15px; margin: 20px 0; border-radius: 5px; }
          .button { display: inline-block; padding: 10px 20px; background: #f44336; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; padding: 20px; color: #777; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Login Detected 🔔</h1>
          </div>
          <div class="content">
            <h2>Hi ${username},</h2>
            <p>We noticed a new login to your account.</p>
            <div class="info-box">
              <p><strong>Date:</strong> ${loginTime}</p>
            </div>
            <p>If this was you, no action is needed.</p>
            <p>If not, please reset your password immediately:</p>
            <a href="${process.env.FRONTEND_URL}/forgot-password" class="button">Reset Password</a>
          </div>
          <div class="footer">
            <p>Stay secure,<br>The E-Commerce Team</p>
            <p>© 2024 E-Commerce Platform. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  profileImageUploaded: (username: string) => ({
    subject: 'Profile Image Updated',
    html: `
      <!DOCTYPE html>
      <html>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <h2>Hi ${username},</h2>
          <p>Your profile image has been successfully updated.</p>
          <p>Best regards,<br>The E-Commerce Team</p>
        </div>
      </body>
      </html>
    `
  })
};