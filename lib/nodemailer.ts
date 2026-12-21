import nodemailer from 'nodemailer';

// Escape user-supplied values before interpolating them into email HTML.
export const escapeHtml = (value: unknown): string =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Zoho Mail SMTP (bwsa@brainworksstudioafrica.com is hosted on Zoho, not Gmail).
export const createTransporter = () => {
  return nodemailer.createTransport({
    host: 'smtp.zoho.com',
    port: 465,
    secure: true,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const sendBookingConfirmation = async (userEmail: string, bookingDetails: any) => {
  const transporter = createTransporter();
  
  const mailOptions = {
    from: process.env.SMTP_USER,
    to: userEmail,
    subject: 'Booking Confirmation - Brain Works Studio Africa',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #8B4513;">Booking Confirmation</h2>
        <p>Dear ${escapeHtml(bookingDetails.userName)},</p>
        <p>Thank you for booking with Brain Works Studio Africa. Your booking has been received and is pending review.</p>
        
        <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Booking Details:</h3>
          <p><strong>Service:</strong> ${escapeHtml(bookingDetails.serviceCategory)}</p>
          <p><strong>Date:</strong> ${escapeHtml(bookingDetails.date)}</p>
          <p><strong>Time:</strong> ${escapeHtml(bookingDetails.startTime)} - ${escapeHtml(bookingDetails.endTime)}</p>
          <p><strong>Location:</strong> ${escapeHtml(bookingDetails.location)}</p>
        </div>
        
        <p>We will review your booking and get back to you within 24 hours.</p>
        <p>Best regards,<br>Brain Works Studio Africa Team</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

export const sendCreativeInvitation = async (
  email: string,
  inviteUrl: string,
  invitedByName: string
) => {
  const transporter = createTransporter();

  const mailOptions = {
    from: process.env.SMTP_USER,
    to: email,
    subject: "You're invited — Brain Works Studio Africa Creative Platform",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1A3050;">You're invited to join Brain Works Studio Africa</h2>
        <p>${escapeHtml(invitedByName)} has invited you to create your Brain Works Studio Africa creative account —
          your own professional profile, portfolio page, and private dashboard, connected to the main company portfolio.</p>
        <div style="margin: 28px 0;">
          <a href="${inviteUrl}" style="background: #B68B35; color: #ffffff; padding: 12px 28px; text-decoration: none; border-radius: 4px; font-weight: 600; display: inline-block;">
            Set Up Your Account
          </a>
        </div>
        <p style="color: #5c5c5c; font-size: 13px;">This link is unique to ${escapeHtml(email)} and expires in 7 days.
          If you weren't expecting this invitation, you can safely ignore this email.</p>
        <p>Best regards,<br>Brain Works Studio Africa</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

export const sendBookingStatusUpdate = async (userEmail: string, status: string, bookingDetails: any) => {
  const transporter = createTransporter();
  
  const statusText = status === 'accepted' ? 'Approved' : 'Declined';
  const statusColor = status === 'accepted' ? '#22C55E' : '#EF4444';
  
  const mailOptions = {
    from: process.env.SMTP_USER,
    to: userEmail,
    subject: `Booking ${statusText} - Brain Works Studio Africa`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: ${statusColor};">Booking ${statusText}</h2>
        <p>Dear ${escapeHtml(bookingDetails.userName)},</p>
        <p>Your booking has been <strong style="color: ${statusColor};">${status}</strong>.</p>
        
        <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3>Booking Details:</h3>
          <p><strong>Service:</strong> ${escapeHtml(bookingDetails.serviceCategory)}</p>
          <p><strong>Date:</strong> ${escapeHtml(bookingDetails.date)}</p>
          <p><strong>Time:</strong> ${escapeHtml(bookingDetails.startTime)} - ${escapeHtml(bookingDetails.endTime)}</p>
          <p><strong>Location:</strong> ${escapeHtml(bookingDetails.location)}</p>
        </div>
        
        ${bookingDetails.adminNotes ? `<p><strong>Notes:</strong> ${escapeHtml(bookingDetails.adminNotes)}</p>` : ''}
        
        <p>Thank you for choosing Brain Works Studio Africa!</p>
        <p>Best regards,<br>Brain Works Studio Africa Team</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};