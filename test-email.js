const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: 'kezadushime@gmail.com',
    pass: 'cifojusfondeKpwp'
  }
});

async function testEmail() {
  try {
    console.log('Testing email connection...');
    await transporter.verify();
    console.log('Connection verified!');
    
    const result = await transporter.sendMail({
      from: 'kezadushime@gmail.com',
      to: 'kezadushime@gmail.com',
      subject: 'Test Email',
      text: 'This is a test email'
    });
    
    console.log('Email sent:', result.messageId);
  } catch (error) {
    console.error('Error:', error);
  }
}

testEmail();