/**
 * ==============================================================================
 * SCRIPT KHỞI TẠO DỮ LIỆU MẪU (DATABASE SEEDER)
 * Dành cho sinh viên mới học Fullstack Web (Node.js + MongoDB/Mongoose)
 * 
 * Mục đích:
 * 1. Kết nối tới cơ sở dữ liệu MongoDB `it4409`.
 * 2. Dọn dẹp (xóa) dữ liệu cũ để tránh trùng lặp.
 * 3. Chèn (insert) danh sách người dùng mẫu ban đầu vào database.
 * 
 * Cách chạy:
 * - Trong terminal thư mục backend, gõ: npm run seed (hoặc node seed.js)
 * ==============================================================================
 */

// 1. Nhập (import) thư viện 'mongoose'
// Mongoose là một thư viện ODM (Object Data Modeling) giúp Node.js giao tiếp với MongoDB
// dễ dàng hơn thông qua việc định nghĩa Schema (khuôn mẫu) và Model (đối tượng thao tác).
require('dotenv').config();
const mongoose = require('mongoose');

// 2. Cấu hình chuỗi kết nối (Connection URI)
// process.env.MONGODB_URI: Đọc biến môi trường nếu có (ví dụ khi deploy hoặc dùng MongoDB Atlas).
// Nếu không có, mặc định dùng MongoDB chạy trên máy tính cá nhân:
// - IP: 127.0.0.1 (localhost)
// - Cổng mặc định của MongoDB: 27017
// - Tên Database: it4409
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/it4409';

// 3. Định nghĩa Schema (Khuôn mẫu dữ liệu)
// Schema giống như "bản vẽ thiết kế", quy định mỗi document (bản ghi) trong bảng 'users' sẽ có những trường nào,
// kiểu dữ liệu gì và các ràng buộc (validation) ra sao.
const userSchema = new mongoose.Schema(
  {
    // Trường họ và tên
    name: {
      type: String,                               // Kiểu chuỗi ký tự
      required: [true, 'Họ và tên là bắt buộc'],   // Bắt buộc phải có, nếu thiếu sẽ báo lỗi này
      minlength: [2, 'Tên người dùng phải có ít nhất 2 ký tự'], // Tối thiểu 2 ký tự
      trim: true,                                 // Tự động cắt bỏ khoảng trắng thừa ở đầu và cuối chuỗi
    },

    // Trường tuổi
    age: {
      type: Number,                               // Kiểu số
      required: [true, 'Tuổi là bắt buộc'],       // Bắt buộc phải có
      min: [0, 'Tuổi không được là số âm'],       // Giá trị nhỏ nhất là 0
      validate: {
        validator: Number.isInteger,              // Ràng buộc phải là số nguyên (không chấp nhận số thập phân)
        message: 'Tuổi phải là số nguyên',
      },
    },

    // Trường email
    email: {
      type: String,                               // Kiểu chuỗi
      required: [true, 'Email là bắt buộc'],      // Bắt buộc phải có
      trim: true,                                 // Cắt bỏ khoảng trắng thừa
      lowercase: true,                            // Tự động chuyển thành chữ thường (ví dụ ABC@GMAIL.COM -> abc@gmail.com)
      match: [/^\S+@\S+\.\S+$/, 'Định dạng email không hợp lệ'], // Biểu thức chính quy (Regex) kiểm tra cấu trúc email
    },

    // Trường địa chỉ
    address: {
      type: String,                               // Kiểu chuỗi
      trim: true,                                 // Cắt bỏ khoảng trắng thừa
      default: '',                                // Không bắt buộc, nếu không nhập thì mặc định là chuỗi rỗng
    },
  },
  {
    // timestamps: true tự động sinh ra 2 trường:
    // - createdAt: Thời điểm bản ghi được tạo
    // - updatedAt: Thời điểm bản ghi được cập nhật lần cuối
    timestamps: true,
  }
);

// 4. Tạo Model từ Schema
// Model là cầu nối giữa code JavaScript và MongoDB Collection.
// Mongoose sẽ tự động lấy tên 'User', chuyển thành chữ thường và số nhiều -> tạo collection 'users' trong MongoDB.
const User = mongoose.model('User', userSchema);

// 5. Danh sách dữ liệu mẫu theo yêu cầu của bài tập:
// - Bản thân bạn ở vị trí đầu tiên
// - Các bạn thành viên trong nhóm BTL và bạn bè xung quanh
const sampleUsers = [
  {
    name: 'Hoàng Phúc Hưng (Tôi)',
    age: 20,
    email: 'Hung.HP2416216@sis.hust.edu.vn',
    address: 'Hà Nội',
  },
  {
    name: 'Nguyễn Trọng Gia Khánh',
    age: 20,
    email: 'Khanh.NTG2416244@sis.hust.edu.vn',
    address: 'Hà Nội',
  },
  {
    name: 'Mai Huy Hoàng',
    age: 20,
    email: 'Hoang.MH2400046@sis.hust.edu.vn',
    address: 'Hà Nội',
  },
  {
    name: 'Trần Quang Trường',
    age: 20,
    email: 'Truong.TQ2416377@sis.hust.edu.vn',
    address: 'Hà Nội',
  },
  {
    name: 'Thái Doãn Minh',
    age: 20,
    email: 'Minh.TD2416564@sis.hust.edu.vn',
    address: 'Hà Nội',
  },
  {
    name: 'Phạm Quang Vinh',
    age: 20,
    email: 'Vinh.PQ2416648@sis.hust.edu.vn',
    address: 'Hà Nội',
  },
  {
    name: 'Kim Việt Tiến',
    age: 20,
    email: 'Tien.KV2416618@sis.hust.edu.vn',
    address: 'Hà Nội',
  },
];

// 6. Hàm bất đồng bộ thực hiện quá trình khởi tạo (Seeding)
async function seedDatabase() {
  try {
    console.log('🔄 Đang kết nối tới MongoDB...');

    // Lệnh await mongoose.connect(): Chờ kết nối tới cơ sở dữ liệu thành công mới chạy tiếp
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Đã kết nối MongoDB thành công!');
    console.log(`📌 Database URI: ${MONGODB_URI}`);

    // User.deleteMany({}): Xóa tất cả các bản ghi đang có trong collection 'users'
    // Việc này giúp mỗi lần chạy seeder thì database được reset sạch sẽ, không bị nhân bản dữ liệu
    const deletedCount = await User.deleteMany({});
    console.log(`🧹 Đã dọn dẹp ${deletedCount.deletedCount} bản ghi cũ.`);

    // User.insertMany(sampleUsers): Chèn đồng loạt mảng danh sách người dùng vào MongoDB
    // Mongoose sẽ tự động kiểm tra (validate) từng phần tử theo schema đã định nghĩa ở trên
    const insertedUsers = await User.insertMany(sampleUsers);
    console.log(`🎉 Đã thêm thành công ${insertedUsers.length} người dùng vào database!`);

    // In danh sách ra màn hình console để kiểm tra trực quan
    console.log('\n--- DANH SÁCH NGƯỜI DÙNG VỪA NẠP ---');
    insertedUsers.forEach((u, i) => {
      console.log(`${i + 1}. ${u.name} | Tuổi: ${u.age} | Email: ${u.email} | ĐC: ${u.address}`);
    });

    console.log('\n✨ Khởi tạo Database hoàn tất!');

    // Thoát tiến trình Node.js với mã 0 (thành công)
    process.exit(0);
  } catch (error) {
    // Bắt lỗi nếu kết nối thất bại hoặc dữ liệu không hợp lệ
    console.error('❌ Lỗi khi khởi tạo database:', error.message);
    // Thoát tiến trình với mã 1 (báo hiệu có lỗi)
    process.exit(1);
  }
}

// 7. Gọi hàm thực thi
seedDatabase();
