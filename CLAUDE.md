# Lái xe Bình Thạnh

Game thế giới mở kiểu GTA chạy trên web, dựng phường Thạnh Mỹ Tây (Bình Thạnh cũ) theo bản đồ và ảnh thật. Trả lời người dùng bằng tiếng Việt.

Trang chơi công khai: https://hdminh.github.io/lai-xe-binh-thanh/ . Repo công khai; đẩy thay đổi trong `game/` lên `main` là trang tự cập nhật (`.github/workflows/pages.yml`). Không ghi link riêng, email, số điện thoại hay đường dẫn máy vào repo; tải lại dữ liệu bản đồ thì gỡ các thẻ liên hệ trước khi commit.

## Người dùng muốn gì
- Giống thật nhất có thể. Cái gì ngoài đời không có thì không tự thêm: vạch, dải phân cách, rào giữa cầu, hàng quán ở khúc cua.
- Ưu tiên quanh CII Tower: Điện Biên Phủ, Nguyễn Văn Thương và chợ Văn Thánh, Nguyễn Gia Trí (cả đoạn nối dài), Ung Văn Khiêm, Pearl Plaza và cầu đi bộ, công viên Văn Thánh, ga metro Văn Thánh và Tân Cảng, ra tới Xô Viết Nghệ Tĩnh và ngã tư Hàng Xanh.
- Chơi kiểu GTA San Andreas, càng đủ cơ chế càng tốt: đi bộ, cướp xe, đánh nhau, súng, truy nã, nhiệm vụ, vào quán ăn, đi làm ở CII Tower, ngủ khách sạn. Bản đồ nhỏ nên truy nã phải dễ thoát. Bạo lực nhẹ, không máu me.
- Nhân vật và cốt truyện hư cấu. Cơ sở có tên thật chỉ gắn với việc vô hại (ăn, uống, mua, ngủ, làm việc); không cướp quán, không gắn việc xấu. Không dùng tên, logo, nhạc, hình của Rockstar.
- Không phạt tiền khi chạy xe.
- Nội dung đã duyệt 23/12/2026 để bớt rủi ro: lực lượng truy đuổi là "đội tuần tra" hư cấu (áo xám, nón và sọc cam, đèn vàng trắng), không dùng tên, màu áo, trụ sở công an thật; không ai chết, chỉ gục rồi đứng dậy; dân và tuần tra không rơi đồ; có bom khói, không có bom xăng; đua thu phí dự thi, không cược; bị truy nã thì không vào được cơ sở có tên thật; màn đầu có cảnh báo 18+. Đừng làm ngược lại.
- Không lấy thêm dữ liệu từ Google Maps, Street View (trái điều khoản của họ). Phần đã có giữ lại, thay dần bằng ảnh tự chụp.
- Xe tự lái phải đi đúng làn (ô tô bên trái, xe máy sát lề phải) và bật xi nhan trước khi chuyển làn, rẽ.
- Hẻm chỉ cần có, chưa cần chi tiết.
- Dùng nguồn uy tín, mới nhất (2026); ảnh Street View phải xem ngày chụp.

## Cấu trúc
- `game/`: trang chơi, không cần bước build. `index.html`, `js/*.js`, `data/*.json`. three.js 0.187.0 tải từ jsdelivr.
- `data/osm.json`, `data/overture.json`, `data/places.json`: dữ liệu bản đồ gốc tải ngày 22/12/2026. Tải lại thì chạy `python3 tools/loc.py` trước khi commit: bỏ thẻ liên hệ, ảnh, địa chỉ nhà. `NHAY` trong `tools/build.mjs` bỏ các điểm nhạy cảm. `README.md` ghi giấy phép từng tệp.
- `tools/build.mjs`: `data/` + `tools/*.json` -> `game/data/*.json` (khoảng 17 giây). Chạy lại mỗi khi sửa `tools/extra.json`.
- `tools/extra.json`: chỉnh tay theo ảnh. `add` thêm nhà, `drop` bỏ nhà, `cap` chặn chiều cao, `nomed` bỏ dải phân cách, `widemed` thêm dải phân cách, `medroad` và `road` đổi thành mặt đường, `side` thêm vỉa hè, `lot` thêm sân nhựa, `slip` đường nhập chéo vào làn chính, `wid` bề rộng và `lan` số làn đường theo mã OSM, `noway` bỏ đường.
- `tools/height2023.bin`: cao độ nhà đo từ vệ tinh (Google Open Buildings 2.5D, 2023). `tools/photo.json`: số tầng đếm từ ảnh, chỉ nhận khi lệch số đo không quá 4,2 m.
- `tools/anh-tham-chieu.json`: 127 vị trí ảnh Street View đã đối chiếu (toạ độ, hướng, tháng chụp). Không lưu ảnh.
- `game/js/facts.js`: vạch đường, dải phân cách, cột điện, cây theo từng tuyến, kèm tháng chụp ảnh. Sửa ở đây trước khi sửa chỗ khác.
- `wires.js` cột điện, bó cáp, dây rẽ vào nhà, tủ viễn thông (đường nào cột hai bên: `TWO`, bó cáp dày cỡ nào: `FAT`). `mattien.js` mặt tiền thật theo ảnh; dữ liệu đọc tay ở `tools/pho/*.json`, sửa xong chạy `node tools/pho.mjs`.
- Phần chơi: `khung.js` nối các module, gọi `update`, `render`, `prompts` (gợi ý phím E, F), `marks` (dấu bản đồ), `save`, `load` theo thứ tự trong `TEN`, và là nơi duy nhất bọc `gta.hurt`, `gta.crime`, `gta.end`. Module lỗi thì game vẫn chạy và in lỗi một lần. `ctx` mang mọi thứ dùng chung.
  - `hud.js`, `css/hud.css` giao diện, nút cảm ứng, bảng chọn `hud.list`, màn đen `hud.cut`; `menu.js`, `css/menu.css` màn mở đầu, đoạn mở truyện, menu tạm dừng; `bigmap.js` bản đồ lớn và `ctx.nav` (mọi đích dẫn đường đi qua đây); `save.js` ván lưu `tmt:van`.
  - `combat.js`, `arms.js` vũ khí và dáng đánh; `npc.js` người đi đường, đội tuần tra, mức truy nã; `xe.js` cướp xe theo cửa, cháy nổ; `thoat.js` vùng ra khi bị túm; `khach.js` khách đi xe là người thật (đứng chờ, lên xe, ngồi, xuống; cuốc xe qua `G.m.khach`, nhiệm vụ qua bước `don` và `tra`) và xe kính trong cho chiếc đang lái; `gta.js` đuổi bắt, `tron()` giảm sao.
  - `interiors.js`, `rooms.js` vào nhà (cảnh riêng, đi lại qua `P.inn`), cửa lấy theo bảng hiệu trong `W.pho.shops`; `life.js` tiền, no, chỉ số, tua giờ; `garage.js` nhà và xe; `jobs.js`, `phone.js`, `story.js` việc phụ, điện thoại, nhiệm vụ 9 tới 12; `dilai.js` bơi, metro, taxi, buýt, cầu đi bộ; `fx.js`, `radio.js` tiếng và nhạc tự tổng hợp.
- Khu Landmark 81: `khu81.js` nạp `data/l81.json` (trích từ OSM bằng `node tools/l81.mjs`) rồi gọi bốn mảng, giữ tán cây xa và màu trời sau hoàng hôn quanh khu. Phải chạy trước `buildColliders` để `rails`, `pillars` có tác dụng.
  - `l81.js` tháp và đế (bảng cao từng ô `H`, bảng đèn `DEN`, bảng khe `KHE`); `l81san.js` quảng trường và hai cầu giàn (`isGian()`, `gian()` trong `footbridge.js`); `cpark.js` công viên, hồ nhạc nước (bảng `LOI` dùng số thứ tự trong `l81.json`, trích lại dữ liệu thì phải đối chiếu); `vinhomes.js` đường vào, cổng, biệt thự, cao ốc, khu kho (bảng `KHO`), bãi xe; `loivao.js` ranh khu (màu đường, đèn chuyển dần), cây xăng, nhà ven lối vào; `khuthay.js` khối thay khi thiếu `l81.json` hoặc một mảng lỗi.
  - Đường, nhà của khu chỉnh ở mục `vin` trong `tools/extra.json` (`doi` đổi cao và loại nhà, `mo` chỗ trống); nhà kiểu 10 là nhà do `vinhomes.js` vẽ. Mật độ xe trong khu: hệ số .028 trong `refresh()` của `traffic.js`, tăng lên thì nút tròn trước tháp dễ kẹt.
- `ciiyard.js` sân trước CII Tower (bồn nước, cọ bạc, cổng xếp, vườn góc Nguyễn Văn Thương); `landmarks.js` CII Tower, Pearl Plaza, chợ, HUTECH; `stations.js` hai ga và cầu dây văng; `tau.js` tàu metro chạy theo lịch (90 giây một chuyến mỗi chiều, vị trí chỉ phụ thuộc đồng hồ `t`), toa có bên trong, cửa chắn sân ga; bước lên, đi trong toa, xuống ga nằm ở `dilai.js`; `ground.js` nắn ray cho khớp hai kè ga (`nanRay`); `park.js` Văn Thánh; `footbridge.js` cầu đi bộ; `roadside.js` rào tôn và quán lều; `traffic.js` xe và người, chia làn trong `lane()`; `gta.js` lên xuống xe, đội tuần tra, nhiệm vụ (`MISSIONS`); `player.js` các loại xe (`KINDS`) và nhân vật đi bộ (`walk`). `human.js` khung xương, dáng đi, da và vải của mọi người trong game; hình dạng tạc trong `tools/nguoi.mjs`, sửa xong chạy `node tools/nguoi.mjs` (khoảng 5 giây) để xuất `game/data/nguoi.bin`.

Bảng dáng người (`ROW` trong `human.js`, cao 136 hàng): 0–58 dùng chung, 100–107 người bị kéo khỏi xe, 108–115 khách, 116–131 chơi chung, 132–134 ngồi bệt. Thêm dáng thì lấy hàng trống, đừng đè.

Số gieo của nhà và đường (bảng `lech` trong `meta.json`, do `tools/build.mjs` tự giữ): nhờ nó mà thêm bớt nhà ở một khu không làm cả phường đổi màu, đổi kiểu. Riêng cây rải theo một dãy số chung nên vẫn xê dịch.

Toạ độ: mét, x về đông, z về nam, gốc 10.8025, 106.7165. `x = (lon - 106.7165) * 109362`, `z = (10.8025 - lat) * 110608`. Màu đỉnh là màu tuyến tính.

## Chạy và kiểm tra
- Nếu thiếu `tools/node_modules`: `npm ci --ignore-scripts` trong `tools/`. Các kiểm tra dùng Chrome có sẵn trên máy.
- Xem thử: `node tools/serve.mjs` rồi mở http://localhost:5181 (cấu hình `game` trong `.claude/launch.json`). Các lệnh dưới cần máy chủ này đang chạy.
- `sh tools/idle.sh 17.5` xe giờ cao điểm; `sh tools/flow.sh` xe kẹt và chồng nhau; `sh tools/bots.sh` bốn xe tự lái; `node tools/fps.mjs high 1440 900` tốc độ khung hình (chạy riêng).
- `tools/play.mjs <thư mục> <rộng> <cao> "tên|js|số khung"` chụp một góc: `V(x,y,z, tx,ty,tz, fov)`. Trong js viết `¦` thay cho `|`. `tools/pass.js`, `lui.js`, `diem-xuat-phat.js` là các bài kiểm tra truyền vào đây.
- Trình duyệt tự động thì bỏ qua đoạn mở truyện; thêm `?intro=1` để xem. `M=1 node tools/play.mjs ...` giả điện thoại cảm ứng.
- `ctx.inn.all()` dựng thử mọi loại phòng và báo chỗ không đi tới được; `ctx.inn.check()` in tên cửa theo loại.
- Không mở quá 4 trình duyệt ẩn cùng lúc.

## Chỗ còn ước lượng
- Sân CII Tower: vị trí bồn nước, hàng cọ, vườn đo trên ảnh vệ tinh 2026; bên trong bồn nước, bàn ghế và chiều cao vườn là ước lượng từ ảnh 05–06/2024.
- Chiều cao CII Tower (98 m, chưa có số công bố) và Landmark 1–6 (168 m). Nhà phố có thể lệch một tầng. Khoảng 11.900 nhà trong khoảng trống là dựng theo quy luật.
- Tàu metro: màu sơn, nội thất toa, giờ chạy và quãng nghỉ ở ga là ước lượng; ngoài đời thưa hơn nhiều. Chi tiết trong ga, cầu thang, nhà hàng trong công viên Văn Thánh, vị trí quán lều. Tên quán có thật nhưng gắn vào mặt tiền gần nhất, có thể đã đổi.
- Đèn ở ngã tư Ung Văn Khiêm và Nguyễn Gia Trí có thật (ảnh 05/2026), OSM chưa có thẻ nên thêm trong `tools/build.mjs`. Ung Văn Khiêm để hai chiều theo báo và ảnh, khác thẻ một chiều trên OSM.
- Mặt tiền Nguyễn Gia Trí, Ung Văn Khiêm, Nguyễn Văn Thương và Điện Biên Phủ (đoạn Hàng Xanh tới cầu Văn Thánh), 838 mục, đọc từ ảnh 03–06/2026: vị trí lệch khoảng 1 m, số tầng có thể lệch một tầng, quán có thể đã đổi chủ. Các đường khác vẫn dựng theo quy luật.
- Bên trong nhà, thực đơn, giá, tên công ty trong CII Tower, nhà ở, đài phát thanh đều là phỏng đoán hoặc hư cấu.
- Khu Landmark 81: hai mặt tháp phía tây không có ảnh nên suy theo đối xứng, từng bậc cao có thể sai cỡ 10 m; đỉnh 461,2 m là số có nguồn. Bên trong đế, tượng, cổng, lối xuống hầm, bãi xe, vị trí kho và cột điện (ảnh 2019–2022) là ước lượng. Kiểu mái từng căn biệt thự chia ngẫu nhiên.
- Tông màu: trời đục nắng, ngả ấm; đường, vỉa hè, tường phải có bụi, vết vá, vệt ố. Không làm sạch bóng.
- Vài đoạn rất hẹp (Trường Sa quanh -731,1606 và Phú Mỹ quanh -303,1452) ô tô khó qua.

Dữ liệu bản đồ © OpenStreetMap contributors, Overture Maps Foundation. Giữ dòng ghi nguồn trong `game/index.html`.
