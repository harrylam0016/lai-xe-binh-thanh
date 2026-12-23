# Lái xe Bình Thạnh

Game thế giới mở kiểu GTA chạy trên web, dựng cả quận Bình Thạnh cũ (5 phường: Thạnh Mỹ Tây, Gia Định, Bình Thạnh, Bình Lợi Trung, Bình Quới; 25,7 km² kể cả lề) và toàn bộ quận 2 cũ theo bản đồ và ảnh thật. Trả lời người dùng bằng tiếng Việt.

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
- Trường đại học, toà nhà nổi tiếng, chợ, chùa, nhà thờ: nhìn từ ngoài phải nhận ra ngay, không để khối trống. Không cần vào trong.
- Dùng nguồn uy tín, mới nhất (2026); ảnh Street View phải xem ngày chụp.

## Cấu trúc
- `game/`: trang chơi, không cần bước build. `index.html`, `js/*.js`, `data/*.json`. three.js 0.187.0 tải từ jsdelivr.
- `data/osm.json`, `data/overture.json`, `data/places.json`: dữ liệu bản đồ gốc tải ngày 22 và 23/12/2026 (`tools/fetch-osm.sh`). Tải lại thì chạy `python3 tools/loc.py` trước khi commit: bỏ thẻ liên hệ, ảnh, địa chỉ nhà. `NHAY` trong `tools/build.mjs` bỏ các điểm nhạy cảm. `README.md` ghi giấy phép từng tệp.
- `tools/build.mjs`: `data/` + `tools/*.json` -> `game/data/*.json` (khoảng 3,5 phút, nên chạy nền). Chạy lại mỗi khi sửa `tools/extra.json` hoặc `game/js/mocdl.js`. Ranh: `inCu` khung phường cũ (giữ nguyên nhà, cây như trước), `inQ` trong quận, `WORLD` hợp của hai khung cộng lề 110 m.
- `tools/extra.json`: chỉnh tay theo ảnh. `add` thêm nhà, `drop` bỏ nhà, `cap` chặn chiều cao, `nomed` bỏ dải phân cách, `widemed` thêm dải phân cách, `medroad` và `road` đổi thành mặt đường, `side` thêm vỉa hè, `lot` thêm sân nhựa, `slip` đường nhập chéo vào làn chính, `wid` bề rộng và `lan` số làn đường theo mã OSM, `noway` bỏ đường.
- `tools/height2023.bin.gz` (lưới ghi trong `height2023.json`): cao độ nhà đo từ vệ tinh (Google Open Buildings 2.5D, 2023). `tools/photo.json`: số tầng đếm từ ảnh, chỉ nhận khi lệch số đo không quá 4,2 m.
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
- Công trình dựng riêng (trường đại học, cao ốc, chợ, chùa, nhà thờ, bến xe, cầu Bình Lợi; 132 nơi): `mocdl.js` chỉ có số liệu, dùng chung cho game và `build.mjs`. `MOC` khối thay nhà cũ (kiểu nhà 11), `DON` vùng dọn nhà và cây tự sinh, `CO`, `LOT` sân cỏ, sân nhựa, `CUXA` vùng cư xá Thanh Đa, `NANG` đường nhà ở rộng hơn hẻm, `NHOM` nhóm nghề để bốc biển hiệu. `mocosm.js` do `python3 tools/mocosm.py` sinh ra từ mã OSM.
  - `nhalon.js` bộ công cụ (`Kit`): `K.mat(A trái, B phải)` nhìn từ đường vào, `K.quanh`, `K.khoi`, `K.doc` mái dốc, `K.chu` chữ bảng hiệu. Hàm dựng chạy hai kiểu: `K.mo = 0` lúc nạp chỉ lấy vật cản, cây, đèn, chữ; `K.mo = 1` khi người chơi tới gần mới dựng hình. `dung.js` món dùng chung: dãy lớp học, cổng trường, mái cong, vòm, tượng.
  - `truong.js` các trường đại học và nhà cạnh; `caooc.js` cao ốc, chung cư, cư xá Thanh Đa (bảng `RIENG`); `truongpt.js` trường phổ thông; `bachieu.js` Lăng Ông, chợ Bà Chiểu, Mỹ thuật, bệnh viện; `vanlang.js` Văn Lang, Học viện Cán bộ, cầu Bình Lợi, cầu và đường sắt; `nhatho.js` nhà thờ, chùa, đình, bến xe, bảo tàng.
  - Nhà kiểu 11 không được vẽ tự động: thêm mục vào `MOC` thì phải có hàm dựng, thiếu là thành khối vô hình có vật cản. `NL.L` là danh sách đang có, `hong` là cái bị lỗi.
- Bản đồ rộng nên dựng dần: `blds.toi` dựng nhà theo ô 160 m quanh người chơi (nhà cao hơn 24 m có sẵn từ xa), `cuon.js` cuộn ảnh đèn và cấp đường theo người chơi, bản đồ nhỏ vẽ theo ô 320 m.
- `ciiyard.js` sân trước CII Tower (bồn nước, cọ bạc, cổng xếp, vườn góc Nguyễn Văn Thương); `landmarks.js` CII Tower, Pearl Plaza, chợ, HUTECH; `stations.js` hai ga và cầu dây văng; `tau.js` tàu metro chạy theo lịch (90 giây một chuyến mỗi chiều, vị trí chỉ phụ thuộc đồng hồ `t`), toa có bên trong, cửa chắn sân ga; bước lên, đi trong toa, xuống ga nằm ở `dilai.js`; `ground.js` nắn ray cho khớp hai kè ga (`nanRay`); `park.js` Văn Thánh; `footbridge.js` cầu đi bộ; `roadside.js` rào tôn và quán lều; `traffic.js` xe và người, chia làn trong `lane()`; `gta.js` lên xuống xe, đội tuần tra, nhiệm vụ (`MISSIONS`); `player.js` các loại xe (`KINDS`) và nhân vật đi bộ (`walk`). `human.js` khung xương, dáng đi, da và vải của mọi người trong game; hình dạng tạc trong `tools/nguoi.mjs`, sửa xong chạy `node tools/nguoi.mjs` (khoảng 5 giây) để xuất `game/data/nguoi.bin`.

Bảng dáng người (`ROW` trong `human.js`, cao 136 hàng): 0–58 dùng chung, 100–107 người bị kéo khỏi xe, 108–115 khách, 116–131 chơi chung, 132–134 ngồi bệt. Thêm dáng thì lấy hàng trống, đừng đè.

Số gieo của nhà và đường (bảng `lech` trong `meta.json`, do `tools/build.mjs` tự giữ): nhờ nó mà thêm bớt nhà ở một khu không làm cả phường đổi màu, đổi kiểu. Riêng cây rải theo một dãy số chung nên vẫn xê dịch.

Toạ độ: mét, x về đông, z về nam, gốc 10.8025, 106.7165. `x = (lon - 106.7165) * 109362`, `z = (10.8025 - lat) * 110608`. Màu đỉnh là màu tuyến tính.

## Quận 2
Phần thêm vào Bình Thạnh ("lõi"), chia khối 480 m, nạp dần quanh người chơi. Định dạng dữ liệu, quy ước mã, ngưỡng: `tools/q2/THIET-KE.md`, đọc trước khi sửa. `?q2=0` trên địa chỉ chơi riêng lõi, dùng để so hồi quy: không có quận 2 (`W.q2` = null) thì game phải y như bản chỉ có Bình Thạnh.
- Khung: `W.b` là hộp bao của lõi, `W.the` hình thật (đa giác), `W.wb` khung cả thế giới. Trong hộp `W.b` có 10,7 km² thuộc vùng quận 2, nên đừng lấy `W.b` làm vùng chơi: hỏi `trongMep(x, z)` (chỗ đi được), `cuaLoi(x, z)` (lõi hay khối quận 2 dựng).
- Kiểu nhà 10, 11 ở lõi là nhà do `vinhomes.js`, `mocdl.js` vẽ; ở khối quận 2 là biệt thự, nhà liền kề (`nha2.js`).
- `game/js/q2/`: `khoi.js` nạp và gỡ khối, `tho.js` worker dựng khối, `xa.js` cảnh xa, `nha2.js` kiểu nhà mới, `cay.js` cây, `ham.js` lòng hầm sông Sài Gòn, `ve-ban-do.js` nền bản đồ và tên khu, `ban-do-lon.js` cách vẽ bản đồ lớn, `moc/*.js` công trình dựng tay. File chạy trong worker import `../three.js`, không dùng `'three'`.
- `game/data/q2/` do `node tools/q2/build.mjs` sinh ra (5 tới 10 phút, `--tu=` chạy từ một bước), không sửa tay. Đầu vào `data/q2/` không nằm trong nhánh chính, cách lấy lại ghi ở mục 3 của THIET-KE.md.
- **Đổi `roads.json`, `meta.json`, `buildings.json`, `ground.json` của lõi thì phải chạy lại `tools/q2/build.mjs`**: quận 2 đánh số nút, đường, tên nối tiếp lõi, không dựng lại là đường nối sai chỗ.
- Sửa tay: `tools/q2/sua-duong.json` đường, làn, cao độ cầu; `sua-nen.json` đất, nước, cây, công trường; `sua-nha.json` nhà; `cong-trinh.json` tháp có nguồn; `moc-*.json` chỗ nhường cho công trình dựng tay. Sửa đường xong chạy `node tools/q2/kiem-duong.mjs`.
- Ngưỡng: khối chi tiết 620, 520, 380 m theo mức hình; nạp thêm lúc mở tới 2,5 MB gzip, mỗi khối tới 150 KB (`kiem.mjs` kiểm).
- `PLACES`, `PLACES2` (nơi quận 2), `MISSIONS`, `RACES` chỉ thêm cuối danh sách: số thứ tự nằm trong ván lưu.
- Cố ý không dựng vì chưa có thật (tới 12/2026): tháp Empire 88, tháp 99 tầng, nhà hát opera, Palace Residence, tháp Khát Vọng, sân Rạch Chiếc mới, cầu Cát Lái, Phú Mỹ 2, Thủ Thiêm 3 và 4. Công trường thì để đúng là công trường; có tin mới thì xem ảnh rồi hãy đổi.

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
- Chiều cao CII Tower (98 m, chưa có số công bố) và Landmark 1–6 (168 m). Nhà phố có thể lệch một tầng. Nhà trong khoảng trống dựng theo quy luật, chỉ ở nơi vệ tinh đo cao hơn 2,4 m. Khối gộp cả dãy nhà của Microsoft được chia thành lưới nhà ống.
- Tàu metro: màu sơn, nội thất toa, giờ chạy và quãng nghỉ ở ga là ước lượng; ngoài đời thưa hơn nhiều. Chi tiết trong ga, cầu thang, nhà hàng trong công viên Văn Thánh, vị trí quán lều. Tên quán có thật nhưng gắn vào mặt tiền gần nhất, có thể đã đổi.
- Đèn ở ngã tư Ung Văn Khiêm và Nguyễn Gia Trí có thật (ảnh 05/2026), OSM chưa có thẻ nên thêm trong `tools/build.mjs`. Ung Văn Khiêm để hai chiều theo báo và ảnh, khác thẻ một chiều trên OSM.
- Mặt tiền Nguyễn Gia Trí, Ung Văn Khiêm, Nguyễn Văn Thương và Điện Biên Phủ (đoạn Hàng Xanh tới cầu Văn Thánh), 838 mục, đọc từ ảnh 03–06/2026: vị trí lệch khoảng 1 m, số tầng có thể lệch một tầng, quán có thể đã đổi chủ. Các đường khác vẫn dựng theo quy luật.
- Bên trong nhà, thực đơn, giá, tên công ty trong CII Tower, nhà ở, đài phát thanh đều là phỏng đoán hoặc hư cấu.
- Khu Landmark 81: hai mặt tháp phía tây không có ảnh nên suy theo đối xứng, từng bậc cao có thể sai cỡ 10 m; đỉnh 461,2 m là số có nguồn. Bên trong đế, tượng, cổng, lối xuống hầm, bãi xe, vị trí kho và cột điện (ảnh 2019–2022) là ước lượng. Kiểu mái từng căn biệt thự chia ngẫu nhiên.
- Công trình trong `mocdl.js`: màu và chi tiết đọc từ ảnh báo, trang của trường, Wikimedia Commons; chiều cao phần lớn đo từ vệ tinh. Chưa có ảnh thật rõ mặt ngoài: UKA Bình Thạnh (phối cảnh), Richmond City, nhà thờ Gia Định, chánh điện Bảo Minh, nhà đình Cầu Sơn, mặt sau HIU, các khối phụ Văn Lang, Học viện Cán bộ. Chưa dựng riêng vì thiếu ảnh hoặc vị trí: UBND quận cũ, Bệnh viện Ung Bướu, các trường THPT Võ Thị Sáu, Hoàng Hoa Thám, Phan Đăng Lưu, Trần Văn Giàu.
- Đường ở các phường mới: bề rộng theo số làn OSM, đường có tên 6,2 m; biển hiệu bốc theo nhóm nghề của từng đường, tên quán thật chỉ gắn khi dữ liệu có.
- Quận 2: hình dốc và cao độ phần lớn cầu, bề rộng làn trong hầm, số sàn toà đang xây, chiều cao toà không có số công bố, mặt đứng phía không có ảnh, cẩu và container ở Cát Lái, cột đèn cầu Thủ Thiêm đều là suy ra (danh sách cuối mục 6 THIET-KE.md). Kiểu mặt tiền nhà phố chọn theo quy luật từng khu, không theo ảnh từng nhà.
- Tông màu: trời đục nắng, ngả ấm; đường, vỉa hè, tường phải có bụi, vết vá, vệt ố. Không làm sạch bóng.
- Vài đoạn rất hẹp (Trường Sa quanh -731,1606 và Phú Mỹ quanh -303,1452) ô tô khó qua.

Dữ liệu bản đồ © OpenStreetMap contributors, Overture Maps Foundation; chiều cao nhà Google Open Buildings 2.5D (CC BY 4.0). Giữ dòng ghi nguồn trong `game/index.html`, thêm nguồn thì thêm cả ở `README.md`.
