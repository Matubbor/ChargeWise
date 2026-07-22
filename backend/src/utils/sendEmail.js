const nodemailer = require('nodemailer');

const requiredSmtpKeys = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'SMTP_FROM'];

const isProduction = () => process.env.NODE_ENV === 'production';

const shouldDebugEmail = () => process.env.EMAIL_DEBUG === 'true' || !isProduction();

const logEmailDebug = (message, data = {}) => {
  if (!shouldDebugEmail()) {
    return;
  }

  console.log('[ChargeWise email]', message, data);
};

const safeSmtpErrorMessage = (error) => {
  const code = String(error.code || '').toUpperCase();
  const responseCode = Number(error.responseCode || 0);

  if (code === 'EAUTH' || responseCode === 535) {
    return 'Gmail authentication failed. Check SMTP_USER and SMTP_PASS and use a Gmail App Password.';
  }

  if (code === 'EENVELOPE' || code === 'SMTP_RECIPIENT_REJECTED' || responseCode === 550) {
    return 'Gmail rejected the verification email recipient address.';
  }

  if (['ECONNECTION', 'ECONNREFUSED', 'ETIMEDOUT', 'ESOCKET', 'EDNS'].includes(code)) {
    return 'Could not connect to Gmail SMTP. Check SMTP_HOST, SMTP_PORT, and the network connection.';
  }

  const rawMessage = String(error.message || '').trim();
  const redact = (message, secret, replacement) => secret ? message.replaceAll(secret, replacement) : message;
  const withoutUser = redact(rawMessage, String(process.env.SMTP_USER || ''), '[SMTP_USER]');
  const withoutPassword = redact(withoutUser, String(process.env.SMTP_PASS || ''), '[SMTP_PASS]');
  const redactedMessage = withoutPassword
    .replace(/(?:smtp|https?):\/\/[^@\s]+@/gi, 'smtp://[credentials]@')
    .slice(0, 240);

  return redactedMessage
    ? `Verification email could not be sent: ${redactedMessage}`
    : 'Verification email could not be sent. Check the backend terminal for details.';
};

const sendEmail = async ({ to, subject, text, html }) => {
  const missingKeys = requiredSmtpKeys.filter((key) => !process.env[key]);

  if (missingKeys.length) {
    logEmailDebug('SMTP configuration missing', { missingKeys });
    return {
      sent: false,
      reason: 'SMTP_NOT_CONFIGURED',
      missingKeys,
    };
  }

  const port = Number(process.env.SMTP_PORT || 587);
  if (!Number.isInteger(port) || port <= 0) {
    const error = new Error('SMTP_PORT must be a valid port number.');
    error.code = 'SMTP_INVALID_PORT';
    throw error;
  }

  logEmailDebug('SMTP configuration loaded', {
    host: process.env.SMTP_HOST,
    port,
    userConfigured: Boolean(process.env.SMTP_USER),
    from: process.env.SMTP_FROM || 'ChargeWise <no-reply@chargewise.local>',
  });

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: false,
    requireTLS: true,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  try {
    logEmailDebug('Sending verification email', { to, subject });
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to,
      subject,
      text,
      html,
    });

    if (!info.accepted?.length) {
      const error = new Error('Gmail did not accept the verification email recipient.');
      error.code = 'SMTP_RECIPIENT_REJECTED';
      error.response = info.response;
      throw error;
    }

    logEmailDebug('Email send success', {
      to,
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
      response: info.response,
    });

    return {
      sent: true,
      accepted: info.accepted || [],
      rejected: info.rejected || [],
      messageId: info.messageId,
      response: info.response,
    };
  } catch (error) {
    console.error('[ChargeWise email] SMTP send failed', {
      to,
      message: error.message,
      code: error.code,
      command: error.command,
      responseCode: error.responseCode,
      response: error.response,
    });
    error.safeMessage = safeSmtpErrorMessage(error);
    throw error;
  }
};

module.exports = sendEmail;
