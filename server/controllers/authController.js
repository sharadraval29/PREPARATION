import User from '../models/User.js';
import Otp from '../models/Otp.js';
import { sendEmail } from '../utils/sendEmail.js';
import jwt from 'jsonwebtoken';

// Helper: Generate JWT token for authorized users
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET || 'jwt_secret_default_fallback_key_123', {
    expiresIn: '7d',
  });
};

// Helper: Generate a random 6-digit numeric OTP code
const generateOtpCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * @desc    Register a new user (Verification required)
 * @route   POST /api/auth/register
 */
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Inputs validation
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all required fields' });
    }

    // 2. Check if user already exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User with this email already exists' });
    }

    // 3. Create user record (isVerified default to false)
    const newUser = new User({
      name,
      email,
      password, // Password gets encrypted via Mongoose User model pre-save hook
      isVerified: false,
    });
    await newUser.save();

    // 4. Generate random 6-digit verification OTP code
    const verificationOtp = generateOtpCode();

    // 5. Store OTP record in Otp collection (auto-expires in 5 minutes via TTL index)
    const otpDoc = new Otp({
      email: email.toLowerCase(),
      otp: verificationOtp,
    });
    await otpDoc.save();

    // 6. Send OTP to registered user's email using Nodemailer helper
    await sendEmail({
      to: email,
      subject: 'Verify Your GovExam Prep Account',
      otp: verificationOtp,
    });

    return res.status(201).json({
      success: true,
      message: 'Registration initiated successfully. A 6-digit verification code has been sent to your email.',
    });
  } catch (error) {
    console.error(`[Register Controller Error] ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error during registration process' });
  }
};

/**
 * @desc    Verify OTP code and activate account
 * @route   POST /api/auth/verify-otp
 */
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ success: false, message: 'Email and OTP code are required' });
    }

    // 1. Fetch matching OTP record from database
    const otpRecord = await Otp.findOne({ email: email.toLowerCase(), otp });
    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification code' });
    }

    // 2. Fetch target user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'Target user record not found' });
    }

    // 3. Update user verified state
    user.isVerified = true;
    await user.save();

    // 4. Delete the OTP document since it has been successfully consumed
    await Otp.deleteOne({ _id: otpRecord._id });

    // 5. Generate secure JWT token
    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: 'Account verified and activated successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error(`[Verify OTP Controller Error] ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error during OTP verification process' });
  }
};

/**
 * @desc    Log in authenticated user
 * @route   POST /api/auth/login
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }

    // 1. Find user by unique email
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // 2. Validate password match using model compare utility
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // 3. Check if email verification was completed
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: 'Your email address is not verified yet. Please complete verification.',
      });
    }

    // 4. Create and return authorized token and details
    const token = generateToken(user._id);

    return res.status(200).json({
      success: true,
      message: 'Logged in successfully.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      },
    });
  } catch (error) {
    console.error(`[Login Controller Error] ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error during login process' });
  }
};

/**
 * @desc    Request password reset OTP
 * @route   POST /api/auth/forgot-password
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ success: false, message: 'Please provide email address' });
    }

    // 1. Verify user exists
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User with this email does not exist' });
    }

    // 2. Generate random 6-digit reset code
    const resetOtp = generateOtpCode();

    // 3. Save OTP record
    const otpDoc = new Otp({
      email: email.toLowerCase(),
      otp: resetOtp,
    });
    await otpDoc.save();

    // 4. Email code using Nodemailer
    await sendEmail({
      to: email,
      subject: 'Reset Your Password - GovExam Prep',
      otp: resetOtp,
    });

    return res.status(200).json({
      success: true,
      message: 'Reset passcode sent successfully to your email.',
    });
  } catch (error) {
    console.error(`[Forgot Password Error] ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error during reset request' });
  }
};

/**
 * @desc    Reset password using validation code
 * @route   POST /api/auth/reset-password
 */
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ success: false, message: 'All inputs (email, OTP code, new password) are required' });
    }

    // 1. Verify matching OTP
    const otpRecord = await Otp.findOne({ email: email.toLowerCase(), otp });
    if (!otpRecord) {
      return res.status(400).json({ success: false, message: 'Invalid or expired OTP reset code' });
    }

    // 2. Fetch user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User record not found' });
    }

    // 3. Assign new password and save (Triggers model pre-save bcrypt hash)
    user.password = newPassword;
    await user.save();

    // 4. Delete the used OTP code
    await Otp.deleteOne({ _id: otpRecord._id });

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully. Please log in with your new credentials.',
    });
  } catch (error) {
    console.error(`[Reset Password Error] ${error.message}`);
    return res.status(500).json({ success: false, message: 'Server error during password update process' });
  }
};
