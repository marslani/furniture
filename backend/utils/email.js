const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

async function sendOrderNotification(order) {
  const to = process.env.ORDER_NOTIFY_EMAIL || 'sbuddies4@gmail.com';
  const items = order.orderItems.map(i => `- ${i.qty} x ${i.product} @ ${i.price}`).join('\n');
  const html = `<p>New order received:</p><pre>${JSON.stringify(order, null, 2)}</pre>`;

  const info = await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject: `New Order ${order._id}`,
    text: `New order ${order._id}\n\n${items}`,
    html
  });
  return info;
}

module.exports = { sendOrderNotification, transporter };
