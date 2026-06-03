const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role: { type: String, enum: ['intern', 'admin'], default: 'intern' },
    department: { type: String, default: 'General' },
    position: { type: String, default: 'Intern' },
    status: { type: String, enum: ['online', 'offline', 'working'], default: 'offline' },
    leaveBalance: { type: Number, default: 15 },
    avatar: { type: String, default: '' },
    joiningDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', function () {
  if (!this.isModified('password')) return Promise.resolve();
  return bcrypt.genSalt(10).then((salt) =>
    bcrypt.hash(this.password, salt).then((hash) => {
      this.password = hash;
    })
  );
});

// Match password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
