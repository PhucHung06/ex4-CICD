# Kế Hoạch Triển Khai CI/CD Với Docker & GitHub Actions

## 1. Mục tiêu
- Hiểu khái niệm CI/CD và vai trò của Docker trong quy trình triển khai phần mềm.
- Tạo `Dockerfile` cho một ứng dụng Node.js (Express) tối giản.
- Thiết lập GitHub Actions workflow để tự động build & push Docker image lên Docker Hub.
- Làm quen với GitHub Secrets để bảo mật thông tin đăng nhập phục vụ CI/CD.

---

## 2. Tổng quan kiến trúc CI/CD

```text
Developer → git push (main) → GitHub
                                ↓
                    GitHub Actions (CI/CD)
                                ↓
                      Build Docker Image
                                ↓
                      Push lên Docker Hub
                                ↓
                 (Tuỳ chọn) Deploy lên Server
```

- **CI (Continuous Integration):** Tự động build & push Docker image khi có commit push lên nhánh `main`.
- **CD (Continuous Deployment):** Minh hoạ bước deploy qua SSH (chưa yêu cầu server thật).

---

## 3. Yêu cầu chuẩn bị
- [ ] Tài khoản **GitHub** và một repository mới để chứa mã nguồn.
- [ ] Tài khoản **Docker Hub** tại [https://hub.docker.com/](https://hub.docker.com/).
- [ ] Công cụ local: Git, Node.js / npm (tuỳ chọn để test local và sinh `package-lock.json`).

---

## 4. Cấu trúc project mục tiêu

```text
deploy_ex4/
├── index.js
├── package.json
├── package-lock.json
├── Dockerfile
├── .gitignore
└── .github/
    └── workflows/
        └── cicd-docker.yml
```

*(Tham khảo repo mẫu: `https://github.com/lamdb/it4409-ex4-cicd-docker.git`)*

---

## 5. Kế hoạch thực hiện chi tiết

### Giai đoạn 1: Khởi tạo mã nguồn ứng dụng Node.js
- [ ] **Tạo `package.json`**:
  - `name`: `"ex4-cicd-docker"`, `version`: `"1.0.0"`, `main`: `"index.js"`, `type`: `"commonjs"`
  - `scripts`: `"start": "node index.js"`
  - `dependencies`: `"express": "^5.2.1"`
- [ ] **Tạo `index.js`**:
  - Khởi tạo server Express lắng nghe tại cổng `3000`.
  - Route `GET /` trả về HTTP `200` với nội dung `"Xin chào bạn"`.
- [ ] **Cài đặt dependencies** (`npm install`) để sinh `package-lock.json` và tạo `.gitignore` (loại trừ `node_modules/`).

### Giai đoạn 2: Docker hóa ứng dụng
- [ ] **Tạo `Dockerfile`**:
  - Base image: `FROM node:18-alpine`
  - Thiết lập thư mục làm việc: `WORKDIR /app`
  - Copy `package*.json` và chạy `RUN npm install`
  - Copy toàn bộ mã nguồn: `COPY . .`
  - Mở cổng `EXPOSE 3000`
  - Lệnh khởi chạy: `CMD ["node", "index.js"]`

### Giai đoạn 3: Thiết lập GitHub Actions Workflow
- [ ] **Tạo file `.github/workflows/cicd-docker.yml`**:
  - Trigger: `on: push` vào nhánh `main`.
  - **Job 1 (`build-and-push`)** chạy trên `ubuntu-latest`:
    1. `actions/checkout@v4`: Lấy source code từ GitHub.
    2. `docker/setup-buildx-action@v3`: Chuẩn bị môi trường build Docker.
    3. `docker/login-action@v3`: Đăng nhập Docker Hub sử dụng `${{ secrets.DOCKERHUB_USERNAME }}` và `${{ secrets.DOCKERHUB_TOKEN }}`.
    4. `docker/build-push-action@v5`: Build image từ `Dockerfile` và push lên Docker Hub với `tags: <dockerhub-username>/it4409-sample:staging` *(thay `<dockerhub-username>` bằng tên tài khoản Docker Hub của bạn)*.
  - **Job 2 (`deploy`)** chạy sau `build-and-push` (`needs: build-and-push`):
    - Minh hoạ bước SSH vào server bằng `appleboy/ssh-action@v1.0.3` (dùng `SERVER_HOST`, `SERVER_USER`, `SERVER_SSH_KEY` để chạy `docker compose pull`, `down`, `up -d`). *Lưu ý: bước này sẽ không chạy thành công nếu chưa cấu hình server thật.*

### Giai đoạn 4: Push code & Quan sát lỗi ban đầu (trước khi cấu hình Secrets)
- [ ] Khởi tạo Git, thêm remote GitHub và push lên nhánh `main`:
  ```bash
  git add .
  git commit -m "Add Dockerfile and CI/CD workflow"
  git push origin main
  ```
- [ ] Vào tab **Actions** trên GitHub để kiểm tra: workflow sẽ chạy tự động và báo lỗi ở bước `Login to Docker Hub` (`Username and password required`) do chưa thiết lập Secrets.

### Giai đoạn 5: Tạo Docker Hub Access Token & Cấu hình GitHub Secrets
- [ ] **Trên Docker Hub**:
  - Vào **Account → Settings → Personal access tokens**.
  - Tạo token mới (ví dụ tên `Github-CICD`), chọn quyền **Read, Write, Delete**.
  - Copy và lưu lại chuỗi access token.
- [ ] **Trên GitHub Repository**:
  - Vào **Settings → Secrets and variables → Actions → Repository secrets**.
  - Tạo 2 secrets:
    | Name | Giá trị |
    | :--- | :--- |
    | `DOCKERHUB_USERNAME` | Tên tài khoản Docker Hub của bạn |
    | `DOCKERHUB_TOKEN` | Access token vừa tạo ở Docker Hub |

### Giai đoạn 6: Chạy lại Workflow & Kiểm tra kết quả
- [ ] Tạo một thay đổi nhỏ trong project, commit và push lại lên nhánh `main` để kích hoạt lại workflow.
- [ ] Kiểm tra tab **Actions** trên GitHub: xác nhận job **Build & Push Docker Image** chạy thành công (`succeeded`).
- [ ] Kiểm tra trên **Docker Hub**: xác nhận repository `<dockerhub-username>/it4409-sample` đã xuất hiện với tag `staging`.
