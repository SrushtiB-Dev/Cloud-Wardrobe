export async function updateProfile(req, res, next) {
  try {
    const { name, phone, profileImage, address } = req.body;
    const user = req.user;

    if (typeof name === 'string') {
      user.name = name.trim();
    }
    if (typeof phone === 'string') {
      user.phone = phone.trim();
    }
    if (typeof profileImage === 'string') {
      user.profileImage = profileImage.trim();
    }
    if (address && typeof address === 'object') {
      user.address = {
        line1: typeof address.line1 === 'string' ? address.line1.trim() : user.address?.line1 || '',
        line2: typeof address.line2 === 'string' ? address.line2.trim() : user.address?.line2 || '',
        city: typeof address.city === 'string' ? address.city.trim() : user.address?.city || '',
        state: typeof address.state === 'string' ? address.state.trim() : user.address?.state || '',
        postalCode:
          typeof address.postalCode === 'string'
            ? address.postalCode.trim()
            : user.address?.postalCode || '',
        country:
          typeof address.country === 'string' ? address.country.trim() : user.address?.country || 'India',
      };
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: user.toSafeObject(),
    });
  } catch (err) {
    return next(err);
  }
}
