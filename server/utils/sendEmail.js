import nodemailer from 'nodemailer';

export const sendEmail = async ({ to, subject, otp }) => {
  // Transporter config using environment parameters
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true', // True for port 465, false otherwise
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          margin: 0;
          padding: 0;
          background-color: #f8fafc;
        }
        .container {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
          max-width: 600px;
          margin: 40px auto;
          padding: 30px;
          background-color: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.05);
        }
        .header {
          text-align: center;
          margin-bottom: 30px;
        }
        .logo {
          font-size: 24px;
          font-weight: 800;
          color: #FF6600;
          letter-spacing: -0.5px;
        }
        .title {
          font-size: 20px;
          font-weight: 700;
          color: #1e293b;
          margin-top: 10px;
        }
        .otp-box {
          background-color: #f8fafc;
          border: 2px dashed #e2e8f0;
          border-radius: 12px;
          padding: 20px;
          text-align: center;
          margin: 25px 0;
        }
        .otp-code {
          font-size: 36px;
          font-weight: 800;
          letter-spacing: 6px;
          color: #FF6600;
          margin: 0;
        }
        .text {
          font-size: 14px;
          color: #475569;
          line-height: 1.6;
        }
        .footer {
          font-size: 11px;
          color: #94a3b8;
          text-align: center;
          margin-top: 40px;
          border-top: 1px solid #e2e8f0;
          padding-top: 20px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">GEP</div>
          <div class="title">${subject}</div>
        </div>
        <p class="text">Hello,</p>
        <p class="text">Thank you for choosing GovExam Prep. Please use the following 6-digit one-time passcode (OTP) to complete your verification. This code is valid for 5 minutes (300 seconds).</p>
        
        <div class="otp-box">
          <h1 class="otp-code">${otp}</h1>
        </div>
        
        <p class="text">If you did not request this code, please ignore this message. Your security is our highest priority.</p>
        
        <div class="footer">
          This is an automated verification notification from GovExam Prep. Please do not reply.
        </div>
      </div>
    </body>
    </html>
  `;

  const mailOptions = {
    from: `"GovExam Prep" <${process.env.EMAIL_USER || 'no-reply@govexamprep.com'}>`,
    to,
    subject,
    html: htmlContent,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email Service] Verification mail sent successfully to ${to}. ID: ${info.messageId}`);
    return info;
  } catch (error) {
    console.warn(`[Email Service WARNING] SMTP failed to send mail. Logging fallback details:`);
    console.log(`\n======================================================`);
    console.log(`💌 MAIL TO: ${to}`);
    console.log(`💌 SUBJECT: ${subject}`);
    console.log(`💌 CODE:    ${otp}`);
    console.log(`======================================================\n`);
    return { fallback: true, otp };
  }
};
