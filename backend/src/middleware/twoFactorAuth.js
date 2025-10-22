import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { User } from '../models/User';

export const setup2FA = async (req, res) => {
  try {
    const { userId } = req;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Generate secret
    const secret = speakeasy.generateSecret({
      name: `KaamDhanda:${user.email}`,
    });

    // Save secret to user
    user.twoFactorSecret = secret.base32;
    user.twoFactorEnabled = false; // Will be enabled after verification
    await user.save();

    // Generate QR code
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

    res.json({
      secret: secret.base32,
      qrCode: qrCodeUrl,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error setting up 2FA', error: error.message });
  }
};

export const verify2FA = async (req, res) => {
  try {
    const { userId } = req;
    const { token } = req.body;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token,
    });

    if (!verified) {
      return res.status(400).json({ message: 'Invalid verification code' });
    }

    user.twoFactorEnabled = true;
    await user.save();

    res.json({ message: '2FA enabled successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error verifying 2FA', error: error.message });
  }
};

export const verify2FAToken = async (req, res, next) => {
  try {
    const { userId } = req;
    const { token } = req.body;

    const user = await User.findById(userId);
    if (!user || !user.twoFactorEnabled) {
      return next();
    }

    const verified = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token,
    });

    if (!verified) {
      return res.status(401).json({ message: 'Invalid 2FA token' });
    }

    next();
  } catch (error) {
    res.status(500).json({ message: 'Error verifying 2FA token', error: error.message });
  }
};