
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Signup sathi - tujhya signup.html madhun username, password yenar
exports.signup = async (req, res) => {
  try {
    const { username, password } = req.body;
    const oldUser = await User.findOne({ username });
    if (oldUser) return res.json({ message: 'Username already ahe!' });

    const hashed = await bcrypt.hash(password, 10);
    await new User({ username, password: hashed }).save();
    res.json({ message: 'Signup Zala!' });
  } catch (e) {
    res.status(500).json({ message: 'Error' });
  }
};

// Login sathi - tujhya login.component.ts madhun username, password yenar
exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const u = await User.findOne({ username });
    if (!u) return res.json({ success: false });

    const isMatch = await bcrypt.compare(password, u.password);
    if (!isMatch) return res.json({ success: false });

    const token = jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET || 'organic_secret_123');
    // Tujha login res.user.role baghtoy mhanun user pathavla ahe
    res.json({ success: true, token, user: u });
  } catch (e) {
    res.status(500).json({ success: false });
  }
};