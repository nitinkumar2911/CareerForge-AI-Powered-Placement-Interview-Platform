const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
      maxlength: 50
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email address'
      ]
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: 6,
      select: false
    },
    role: {
      type: String,
      enum: ['student', 'recruiter', 'admin'],
      default: 'student'
    },
    avatar: {
      type: String,
      default: ''
    },
    title: {
      type: String,
      default: ''
    },
    bio: {
      type: String,
      default: ''
    },
    phone: {
      type: String,
      default: ''
    },
    location: {
      type: String,
      default: ''
    },
    skills: {
      type: [String],
      default: []
    },
    githubUrl: {
      type: String,
      default: ''
    },
    linkedinUrl: {
      type: String,
      default: ''
    },
    portfolioUrl: {
      type: String,
      default: ''
    },
    leetcodeUrl: {
      type: String,
      default: ''
    },
    // Student specifics
    college: {
      type: String,
      default: ''
    },
    graduationYear: {
      type: String,
      default: ''
    },
    cgpa: {
      type: String,
      default: ''
    },
    intermediate: {
      schoolName: { type: String, default: '' },
      board: { type: String, default: '' },
      passingYear: { type: String, default: '' },
      percentage: { type: String, default: '' }
    },
    highSchool: {
      schoolName: { type: String, default: '' },
      board: { type: String, default: '' },
      passingYear: { type: String, default: '' },
      percentage: { type: String, default: '' }
    },
    // Recruiter specifics
    companyName: {
      type: String,
      default: ''
    },
    companyWebsite: {
      type: String,
      default: ''
    },
    // Two-factor authentication OTP
    loginOtp: {
      type: String,
      select: false
    },
    loginOtpExpires: {
      type: Date,
      select: false
    }
  },
  { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  // Prevent double-hashing if password is already a bcrypt hash
  if (typeof this.password === 'string' && (this.password.startsWith('$2a$') || this.password.startsWith('$2b$'))) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare entered password with hashed password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
