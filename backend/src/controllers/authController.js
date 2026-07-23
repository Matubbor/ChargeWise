const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const sendEmail = require('../utils/sendEmail');

const generateToken = (id) =>
  jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

const sendUserResponse = (res, user, statusCode = 200) => {
  return res.status(statusCode).json({
    token: generateToken(user._id),
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    },
  });
};

const demoEmails = new Set([
  'admin@example.com',
  'driver@example.com',
]);

const verificationExpiryMs = 24 * 60 * 60 * 1000;

const normaliseEmail = (email) =>
  String(email || '')
    .trim()
    .toLowerCase();

const createVerificationToken = () => {
  const token = crypto.randomBytes(32).toString('hex');

  return {
    token,
    hashedToken: crypto
      .createHash('sha256')
      .update(token)
      .digest('hex'),
    expires: new Date(Date.now() + verificationExpiryMs),
  };
};

const frontendUrl = () =>
  (process.env.FRONTEND_URL || 'http://localhost:4200')
    .replace(/\/$/, '');

const buildVerificationUrl = (token) =>
  `${frontendUrl()}/verify-email?token=${encodeURIComponent(token)}`;

const isProduction = () =>
  process.env.NODE_ENV === 'production';

const logDevelopmentFallback = (verificationUrl) => {
  if (isProduction()) {
    return;
  }

  console.warn(
    `DEV EMAIL FALLBACK - verification link: ${verificationUrl}`
  );
};

const emailNotConfiguredMessage =
  'Email service is not configured. Check the backend terminal for the verification link.';

const sendVerificationEmail = async (user, token) => {
  const verificationUrl = buildVerificationUrl(token);

  const subject = 'Verify your ChargeWise account';

  const text = [
    `Hello ${user.name},`,
    '',
    'Thanks for creating a ChargeWise account.',
    'You can already log in normally, but you can also verify your email using the link below.',
    verificationUrl,
    '',
    'This verification link expires in 24 hours.',
    'If you did not create this account, you can ignore this email.',
  ].join('\n');

  const html = `
    <div style="font-family: Arial, sans-serif; color: #111827; line-height: 1.6;">
      <h2 style="color: #0057ff;">
        Verify your ChargeWise account
      </h2>

      <p>Hello ${user.name},</p>

      <p>
        Thanks for creating a ChargeWise account.
        Your account is ready and you can log in normally.
      </p>

      <p>
        You can also confirm that this email address belongs to you
        by using the button below.
      </p>

      <p>
        <a
          href="${verificationUrl}"
          style="
            background: #0057ff;
            color: #ffffff;
            display: inline-block;
            padding: 12px 18px;
            border-radius: 8px;
            text-decoration: none;
            font-weight: 700;
          "
        >
          Verify email address
        </a>
      </p>

      <p>This verification link expires in 24 hours.</p>

      <p>
        If the button does not work, copy and paste this URL
        into your browser:
      </p>

      <p>
        <a href="${verificationUrl}">
          ${verificationUrl}
        </a>
      </p>
    </div>
  `;

  try {
    const emailInfo = await sendEmail({
      to: user.email,
      subject,
      text,
      html,
    });

    if (emailInfo.sent === false) {
      if (
        emailInfo.reason === 'SMTP_NOT_CONFIGURED' &&
        !isProduction()
      ) {
        logDevelopmentFallback(verificationUrl);

        return {
          status: 'development-fallback',
          success: false,
          emailSent: false,
          code: 'EMAIL_NOT_CONFIGURED',
          message: emailNotConfiguredMessage,
          verificationUrl,
        };
      }

      const error = new Error(
        emailInfo.reason ||
          'Verification email was not sent.'
      );

      error.code =
        emailInfo.reason || 'EMAIL_NOT_SENT';

      error.verificationUrl = verificationUrl;

      throw error;
    }

    return {
      status: 'sent',
      success: true,
      emailSent: true,
      verificationUrl,
      emailInfo,
    };
  } catch (error) {
    if (
      error.code === 'SMTP_NOT_CONFIGURED' &&
      !isProduction()
    ) {
      console.warn(
        `[ChargeWise email] ${error.message}`
      );

      logDevelopmentFallback(verificationUrl);

      return {
        status: 'development-fallback',
        success: false,
        emailSent: false,
        code: 'EMAIL_NOT_CONFIGURED',
        message: emailNotConfiguredMessage,
        verificationUrl,
      };
    }

    error.verificationUrl = verificationUrl;

    console.error(
      `[ChargeWise email] Failed to send verification email to ${user.email}: ${error.message}`
    );

    throw error;
  }
};

const ensureDemoUserVerified = async (user) => {
  if (
    !user ||
    !demoEmails.has(user.email) ||
    user.isEmailVerified === true
  ) {
    return;
  }

  user.isEmailVerified = true;
  user.emailVerificationToken = undefined;
  user.emailVerificationExpires = undefined;

  await user.save({
    validateBeforeSave: false,
  });
};

const register = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message:
          'Name, email and password are required.',
      });
    }

    const normalisedEmail =
      normaliseEmail(email);

    const existingUser = await User.findOne({
      email: normalisedEmail,
    });

    if (existingUser) {
      return res.status(400).json({
        message:
          'User already exists with this email.',
      });
    }

    const verification =
      createVerificationToken();

    const user = await User.create({
      name: String(name).trim(),
      email: normalisedEmail,
      password,

      // Public registration must always create
      // a normal user account.
      role: 'user',

      isEmailVerified: false,
      emailVerificationToken:
        verification.hashedToken,
      emailVerificationExpires:
        verification.expires,
    });

    let emailResult;

    try {
      emailResult =
        await sendVerificationEmail(
          user,
          verification.token
        );
    } catch (emailError) {
      console.error(
        `[ChargeWise registration] Account created, but verification email failed: ${emailError.message}`
      );

      /*
       * Registration should still succeed.
       * Email verification is optional and must
       * not prevent the user from logging in.
       */
      return res.status(201).json({
        success: true,
        accountCreated: true,
        emailSent: false,
        message:
          'Account created successfully. You can now log in. The verification email could not be sent.',
      });
    }

    if (
      emailResult.status ===
      'development-fallback'
    ) {
      return res.status(201).json({
        success: true,
        accountCreated: true,
        emailSent: false,
        code: emailResult.code,
        message:
          'Account created successfully. You can now log in. Check the backend terminal for the verification link.',
      });
    }

    return res.status(201).json({
      success: true,
      accountCreated: true,
      emailSent: true,
      message:
        'Account created successfully. You can now log in. A verification email has also been sent.',
      emailMessageId:
        emailResult.emailInfo?.messageId,
    });
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const {
      email,
      password,
    } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message:
          'Email and password are required.',
      });
    }

    const user = await User.findOne({
      email: normaliseEmail(email),
    });

    if (!user) {
      return res.status(401).json({
        message:
          'Invalid email or password.',
      });
    }

    const passwordMatches =
      await user.matchPassword(password);

    if (!passwordMatches) {
      return res.status(401).json({
        message:
          'Invalid email or password.',
      });
    }

    await ensureDemoUserVerified(user);

    /*
     * Email verification is optional.
     * A user can log in whether the email
     * is verified or not.
     */
    return sendUserResponse(res, user);
  } catch (error) {
    return next(error);
  }
};

const getMe = async (req, res) => {
  return res.json({
    user: req.user,
  });
};

const verifyEmail = async (
  req,
  res,
  next
) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({
        message:
          'Verification token is required.',
      });
    }

    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: {
        $gt: new Date(),
      },
    });

    if (!user) {
      return res.status(400).json({
        message:
          'Verification link is invalid or has expired.',
      });
    }

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;

    await user.save({
      validateBeforeSave: false,
    });

    return res.json({
      success: true,
      message:
        'Email verified successfully. You can continue using your account.',
    });
  } catch (error) {
    return next(error);
  }
};

const resendVerification = async (
  req,
  res,
  next
) => {
  try {
    const email =
      normaliseEmail(req.body.email);

    if (!email) {
      return res.status(400).json({
        message: 'Email is required.',
      });
    }

    const user = await User.findOne({
      email,
    });

    /*
     * Do not reveal whether an account exists.
     */
    if (!user) {
      return res.json({
        success: true,
        message:
          'If an account exists and needs verification, a verification email will be sent.',
      });
    }

    await ensureDemoUserVerified(user);

    if (user.isEmailVerified === true) {
      return res.json({
        success: true,
        alreadyVerified: true,
        message:
          'This email is already verified. You can log in.',
      });
    }

    const verification =
      createVerificationToken();

    user.emailVerificationToken =
      verification.hashedToken;

    user.emailVerificationExpires =
      verification.expires;

    await user.save({
      validateBeforeSave: false,
    });

    const emailResult =
      await sendVerificationEmail(
        user,
        verification.token
      );

    if (
      emailResult.status ===
      'development-fallback'
    ) {
      return res.status(202).json({
        success: false,
        emailSent: false,
        code: emailResult.code,
        message: emailResult.message,
      });
    }

    return res.json({
      success: true,
      emailSent: true,
      message:
        'Verification email sent. Please check your inbox.',
      emailMessageId:
        emailResult.emailInfo?.messageId,
    });
  } catch (error) {
    if (error.verificationUrl) {
      return res.status(502).json({
        success: false,
        emailSent: false,
        message:
          error.safeMessage ||
          'Verification email could not be sent. Check the backend terminal for details.',
      });
    }

    return next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  verifyEmail,
  resendVerification,
};