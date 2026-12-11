require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;
const MONGODB_URI = process.env.MONGODB_URI;

// ==========================================
// 1. CẤU HÌNH MIDDLEWARE
// ==========================================
// Cho phép Frontend gọi API mà không bị chặn bởi chính sách CORS
app.use(cors());

// Parse dữ liệu gửi lên dưới dạng JSON trong req.body
app.use(express.json());

// Phục vụ file tĩnh của Frontend (HTML, CSS, JS)
app.use(express.static(path.join(__dirname, '../frontend')));

// ==========================================
// 2. ĐỊNH NGHĨA SCHEMA & MODEL (Mongoose)
// ==========================================
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Họ và tên là bắt buộc'],
      minlength: [2, 'Tên người dùng phải có ít nhất 2 ký tự'],
      trim: true,
    },
    age: {
      type: Number,
      required: [true, 'Tuổi là bắt buộc'],
      min: [0, 'Tuổi không được là số âm'],
      validate: {
        validator: Number.isInteger,
        message: 'Tuổi phải là số nguyên',
      },
    },
    email: {
      type: String,
      required: [true, 'Email là bắt buộc'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Định dạng email không hợp lệ (ví dụ: user@example.com)'],
    },
    address: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true, // Tự động thêm createdAt và updatedAt
  }
);

const User = mongoose.model('User', userSchema);

// ==========================================
// 3. ĐỊNH NGHĨA CÁC ROUTE RESTful API
// ==========================================

// Tạo RegExp hỗ trợ biến thể đặt dấu tiếng Việt (vd: Hóa / hoá, Hòa / hoà, Thúy / thuý)
const TONE_VARIANTS = [
  ['óa', 'oá'], ['òa', 'oà'], ['ỏa', 'oả'], ['õa', 'oã'], ['ọa', 'oạ'],
  ['óe', 'oé'], ['òe', 'oè'], ['ỏe', 'oẻ'], ['õe', 'oẽ'], ['ọe', 'oẹ'],
  ['úy', 'uý'], ['ùy', 'uỳ'], ['ủy', 'uỷ'], ['ũy', 'uỹ'], ['ụy', 'uỵ'],
];

function buildFlexibleSearchRegex(text) {
  let pattern = text.normalize('NFC').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  for (const [oldTone, newTone] of TONE_VARIANTS) {
    pattern = pattern.replace(new RegExp(`(${oldTone}|${newTone})`, 'gi'), `(${oldTone}|${newTone})`);
  }
  return new RegExp(pattern, 'i');
}

/**
 * 🟢 GET /api/users
 * Lấy danh sách người dùng có hỗ trợ Tìm kiếm đa trường & Phân trang
 * Query params:
 *   - page: Số trang (mặc định 1)
 *   - limit: Số bản ghi mỗi trang (mặc định 5, tối đa 100)
 *   - search: Từ khóa tìm kiếm theo tên, email hoặc địa chỉ
 */
app.get('/api/users', async (req, res) => {
  try {
    // 1. Chuẩn hóa tham số phân trang
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 5));
    const search = req.query.search ? req.query.search.trim() : '';

    // 2. Xây dựng bộ lọc tìm kiếm (Search filter)
    const filter = {};
    if (search) {
      const searchRegex = buildFlexibleSearchRegex(search);
      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { address: searchRegex },
      ];
    }

    // 3. Tính số lượng bản ghi cần bỏ qua (skip)
    const skip = (page - 1) * limit;

    // 4. Sử dụng Promise.all để chạy song song 2 truy vấn (tối ưu hiệu năng)
    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: 1, _id: 1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    res.json({
      success: true,
      data: {
        users,
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    console.error('Lỗi khi lấy danh sách users:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi lấy danh sách người dùng',
      error: error.message,
    });
  }
});

/**
 * 🟢 POST /api/users
 * Tạo mới một người dùng
 * Body: { name, age, email, address }
 */
app.post('/api/users', async (req, res) => {
  try {
    const { name, age, email, address } = req.body;

    // 1. Kiểm tra sơ bộ các trường bắt buộc
    if (!name || age === undefined || age === null || !email) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng điền đầy đủ họ tên, tuổi và email',
      });
    }

    // 2. Chuẩn hóa & kiểm tra trùng email
    const normalizedEmail = email.toString().trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email này đã tồn tại trong hệ thống, vui lòng chọn email khác',
      });
    }

    // 3. Tạo và lưu user mới
    const newUser = await User.create({
      name,
      age,
      email: normalizedEmail,
      address,
    });

    res.status(201).json({
      success: true,
      message: 'Tạo người dùng mới thành công',
      data: newUser,
    });
  } catch (error) {
    // Xử lý lỗi validation từ Mongoose
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }

    console.error('Lỗi khi tạo user:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi tạo người dùng',
      error: error.message,
    });
  }
});

/**
 * 🟢 PUT /api/users/:id
 * Cập nhật thông tin người dùng theo ID
 * Params: id
 * Body: { name, age, email, address }
 */
app.put('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Kiểm tra tính hợp lệ của ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID người dùng không hợp lệ',
      });
    }

    const { name, age, email, address } = req.body;
    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (age !== undefined) updateData.age = age;
    if (address !== undefined) updateData.address = address;

    if (email !== undefined) {
      const normalizedEmail = email.toString().trim().toLowerCase();
      // Kiểm tra xem email mới có bị trùng với user khác không
      const emailDuplicate = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: id },
      });
      if (emailDuplicate) {
        return res.status(400).json({
          success: false,
          message: 'Email này đã được sử dụng bởi một tài khoản khác',
        });
      }
      updateData.email = normalizedEmail;
    }

    // 2. Cập nhật với tùy chọn { new: true, runValidators: true }
    // - new: true => trả về bản ghi sau khi cập nhật
    // - runValidators: true => kích hoạt kiểm tra schema của Mongoose
    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        error: 'Không tìm thấy người dùng',
        message: 'Không tìm thấy người dùng',
      });
    }

    res.json({
      success: true,
      message: 'Cập nhật người dùng thành công',
      data: updatedUser,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }

    console.error('Lỗi khi cập nhật user:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi cập nhật thông tin',
      error: error.message,
    });
  }
});

/**
 * 🟢 DELETE /api/users/:id
 * Xóa người dùng theo ID
 * Params: id
 */
app.delete('/api/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Kiểm tra tính hợp lệ của ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'ID người dùng không hợp lệ',
      });
    }

    // 2. Xóa khỏi database
    const deletedUser = await User.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy người dùng để xóa',
      });
    }

    res.json({
      success: true,
      message: 'Đã xóa người dùng thành công',
      data: deletedUser,
    });
  } catch (error) {
    console.error('Lỗi khi xóa user:', error);
    res.status(500).json({
      success: false,
      message: 'Lỗi server khi xóa người dùng',
      error: error.message,
    });
  }
});

// ==========================================
// 4. KẾT NỐI MONGODB & KHỞI CHẠY SERVER
// ==========================================
mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Đã kết nối thành công tới MongoDB!');
    console.log(`📌 Database URI: ${MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, '//$1:***@')}`);
    app.listen(PORT, () => {
      console.log(`🚀 Server Backend đang chạy tại: http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Lỗi kết nối MongoDB:', err.message);
    process.exit(1);
  });
