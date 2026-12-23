# Lái xe Bình Thạnh

Game thế giới mở kiểu GTA chạy trên web, dựng phường Thạnh Mỹ Tây (Bình Thạnh cũ) theo bản đồ và ảnh thật. Trả lời người dùng bằng tiếng Việt.

Trang chơi công khai: https://hdminh.github.io/lai-xe-binh-thanh/ . Repo công khai; đẩy thay đổi trong `game/` lên `main` là trang tự cập nhật (`.github/workflows/pages.yml`). Không ghi link riêng, email, số điện thoại hay đường dẫn máy vào repo; tải lại dữ liệu bản đồ thì gỡ các thẻ liên hệ trước khi commit.

## Người dùng muốn gì
- Giống thật nhất có thể. Cái gì ngoài đời không có thì không tự thêm: vạch, dải phân cách, rào giữa cầu, hàng quán ở khúc cua.
- Ưu tiên quanh CII Tower: Điện Biên Phủ, Nguyễn Văn Thương và chợ Văn Thánh, Nguyễn Gia Trí (cả đoạn nối dài), Ung Văn Khiêm, Pearl Plaza và cầu đi bộ, công viên Văn Thánh, ga metro Văn Thánh và Tân Cảng, ra tới Xô Viết Nghệ Tĩnh và ngã tư Hàng Xanh.
- Chơi kiểu GTA: đi bộ, lấy xe bất kỳ, truy nã, nhiệm vụ. Chưa có súng. Nhân vật và cốt truyện hư cấu, không gắn việc xấu vào người hay cơ sở có thật.
- Xe tự lái phải đi đúng làn (ô tô bên trái, xe máy sát lề phải) và bật xi nhan trước khi chuyển làn, rẽ.
- Hẻm chỉ cần có, chưa cần chi tiết.
- Dùng nguồn uy tín, mới nhất (2026); ảnh Street View phải xem ngày chụp.

## Cấu trúc
- `game/`: trang chơi, không cần bước build. `index.html`, `js/*.js`, `data/*.json`. three.js 0.187.0 tải từ jsdelivr.
- `data/osm.json`, `data/overture.json`: dữ liệu bản đồ gốc tải ngày 22/12/2026.
- `tools/build.mjs`: `data/` + `tools/*.json` -> `game/data/*.json` (khoảng 17 giây). Chạy lại mỗi khi sửa `tools/extra.json`.
- `tools/extra.json`: chỉnh tay theo ảnh. `add` thêm nhà, `drop` bỏ nhà, `cap` chặn chiều cao, `nomed` bỏ dải phân cách, `widemed` thêm dải phân cách, `medroad` và `road` đổi thành mặt đường, `side` thêm vỉa hè, `lot` thêm sân nhựa, `slip` đường nhập chéo vào làn chính, `wid` bề rộng và `lan` số làn đường theo mã OSM, `noway` bỏ đường.
- `tools/height2023.bin`: cao độ nhà đo từ vệ tinh (Google Open Buildings 2.5D, 2023). `tools/photo.json`: số tầng đếm từ ảnh, chỉ nhận khi lệch số đo không quá 4,2 m.
- `tools/anh-tham-chieu.json`: 127 vị trí ảnh Street View đã đối chiếu (toạ độ, hướng, tháng chụp). Không lưu ảnh.
- `game/js/facts.js`: vạch đường, dải phân cách, cột điện, cây theo từng tuyến, kèm tháng chụp ảnh. Sửa ở đây trước khi sửa chỗ khác.
- `wires.js` cột điện, bó cáp, dây rẽ vào nhà, tủ viễn thông (đường nào cột hai bên: `TWO`, bó cáp dày cỡ nào: `FAT`). `mattien.js` mặt tiền thật theo ảnh; dữ liệu đọc tay ở `tools/pho/*.json`, sửa xong chạy `node tools/pho.mjs`.
- `ciiyard.js` sân trước CII Tower (bồn nước, cọ bạc, cổng xếp, vườn góc Nguyễn Văn Thương); `landmarks.js` CII Tower, Pearl Plaza, chợ, HUTECH; `stations.js` hai ga và cầu dây văng; `park.js` Văn Thánh; `footbridge.js` cầu đi bộ; `roadside.js` rào tôn và quán lều; `traffic.js` xe và người, chia làn trong `lane()`; `gta.js` lên xuống xe, công an, nhiệm vụ (`MISSIONS`); `player.js` các loại xe (`KINDS`) và nhân vật đi bộ (`walk`). `human.js` khung xương, dáng đi, da và vải của mọi người trong game; hình dạng tạc trong `tools/nguoi.mjs`, sửa xong chạy `node tools/nguoi.mjs` (khoảng 5 giây) để xuất `game/data/nguoi.bin`.

Toạ độ: mét, x về đông, z về nam, gốc 10.8025, 106.7165. `x = (lon - 106.7165) * 109362`, `z = (10.8025 - lat) * 110608`. Màu đỉnh là màu tuyến tính.

## Chạy và kiểm tra
- Nếu thiếu `tools/node_modules`: `npm ci --ignore-scripts` trong `tools/`. Các kiểm tra dùng Chrome có sẵn trên máy.
- Xem thử: `node tools/serve.mjs` rồi mở http://localhost:5181 (cấu hình `game` trong `.claude/launch.json`). Các lệnh dưới cần máy chủ này đang chạy.
- `sh tools/idle.sh 17.5` xe giờ cao điểm; `sh tools/flow.sh` xe kẹt và chồng nhau; `sh tools/bots.sh` bốn xe tự lái; `node tools/fps.mjs high 1440 900` tốc độ khung hình (chạy riêng).
- `tools/play.mjs <thư mục> <rộng> <cao> "tên|js|số khung"` chụp một góc: `V(x,y,z, tx,ty,tz, fov)`. Trong js viết `¦` thay cho `|`. `tools/pass.js`, `lui.js`, `diem-xuat-phat.js` là các bài kiểm tra truyền vào đây.
- Không mở quá 4 trình duyệt ẩn cùng lúc.

## Chỗ còn ước lượng
- Sân CII Tower: vị trí bồn nước, hàng cọ, vườn đo trên ảnh vệ tinh 2026; bên trong bồn nước, bàn ghế và chiều cao vườn là ước lượng từ ảnh 05–06/2024.
- Chiều cao CII Tower (98 m, chưa có số công bố) và Landmark 1–6 (168 m). Nhà phố có thể lệch một tầng. Khoảng 11.900 nhà trong khoảng trống là dựng theo quy luật.
- Chi tiết trong ga, cầu thang, nhà hàng trong công viên Văn Thánh, vị trí quán lều. Tên quán có thật nhưng gắn vào mặt tiền gần nhất, có thể đã đổi.
- Đèn ở ngã tư Ung Văn Khiêm và Nguyễn Gia Trí có thật (ảnh 05/2026), OSM chưa có thẻ nên thêm trong `tools/build.mjs`. Ung Văn Khiêm để hai chiều theo báo và ảnh, khác thẻ một chiều trên OSM.
- Mặt tiền Nguyễn Gia Trí và Ung Văn Khiêm (480 quán) đọc từ ảnh 05/2026: vị trí lệch khoảng 1 m, số tầng có thể lệch một tầng, quán có thể đã đổi chủ. Các đường khác vẫn dựng theo quy luật.
- Tông màu: trời đục nắng, ngả ấm; đường, vỉa hè, tường phải có bụi, vết vá, vệt ố. Không làm sạch bóng.
- Vài đoạn rất hẹp (Trường Sa quanh -731,1606 và Phú Mỹ quanh -303,1452) ô tô khó qua.

Dữ liệu bản đồ © OpenStreetMap contributors, Overture Maps Foundation. Giữ dòng ghi nguồn trong `game/index.html`.
