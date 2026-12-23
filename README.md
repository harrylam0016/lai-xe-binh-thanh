# Lái xe Bình Thạnh

Game thế giới mở chạy trên trình duyệt, dựng cả quận Bình Thạnh cũ (TP.HCM) từ bản đồ thật.

Chơi: https://hdminh.github.io/lai-xe-binh-thanh/

**Dành cho người từ 18 tuổi.** Có đánh nhau, súng và lấy xe, không máu me. Nhân vật, đội tuần tra, nhiệm vụ, việc làm, thực đơn và giá tiền trong game đều hư cấu, không liên quan tới người, cơ quan hay cơ sở có thật. Dự án cá nhân, miễn phí, không quảng cáo.

Tên và nhãn hiệu trên bảng hiệu thuộc về chủ sở hữu, dự án không liên kết với ai. Muốn gỡ tên cơ sở của bạn thì mở một Issue.

## Chạy trên máy

```bash
cd tools && npm ci --ignore-scripts && cd ..
```

```bash
node tools/serve.mjs
```

Rồi mở http://localhost:5181 .

## Giấy phép

**Mã nguồn** (`game/js`, `game/css`, `game/index.html`, `tools/*.mjs`, `*.js`, `*.py`, `*.sh`): giữ mọi quyền. Bạn được xem và chạy thử, muốn dùng lại thì hỏi trước.

**Dữ liệu** có giấy phép riêng:

| Tệp | Nguồn | Giấy phép |
|---|---|---|
| `data/osm.json` | © OpenStreetMap contributors | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| `data/overture.json` (hình bao nhà) | © OpenStreetMap contributors, Overture Maps Foundation (gồm Microsoft, Google Open Buildings) | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |
| `data/places.json` (địa điểm, đã lọc) | Overture Maps Foundation, [overturemaps.org](https://docs.overturemaps.org/attribution/) | [CDLA Permissive 2.0](https://cdla.dev/permissive-2-0/), phần của Foursquare theo Apache 2.0 |
| `tools/height2023.*` (cao độ nhà 2023) | Google Open Buildings 2.5D Temporal, đã xử lý lại | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| `game/data/roads.json`, `buildings.json`, `ground.json`, `meta.json`, `l81.json` | sinh ra từ các nguồn trên bằng `tools/build.mjs`, `tools/l81.mjs` | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) |

`tools/pho/*.json`, `game/data/pho.json`, `tools/photo.json`, `tools/sat.json`, `game/js/facts.js`: ghi chép bằng mắt khi đối chiếu ảnh đường phố và ảnh vệ tinh trên Google Maps. Không có ảnh nào trong kho này. Phần này không kèm quyền dùng lại, và sẽ được thay dần bằng ảnh tự chụp.

Khu Landmark 81 và Vinhomes Central Park (`game/js/khu81.js`, `l81.js`, `l81san.js`, `cpark.js`, `vinhomes.js`, `loivao.js`) dựng bằng mã theo dữ liệu OpenStreetMap, nhìn theo ảnh trên Wikimedia Commons của Lê Minh Phát, Irene Kuo (CC BY 2.0), Tyto Albatraoz (CC BY 3.0), Mina Nauy, Caogiaan (CC BY-SA 3.0), Joefrance1995, Huỳnh Vĩ Nhơn (CC BY-SA 4.0). Không có ảnh nào trong kho này.

Các trường, chợ, chùa, nhà thờ, cao ốc dựng riêng (`game/js/truong.js`, `caooc.js`, `truongpt.js`, `bachieu.js`, `vanlang.js`, `nhatho.js`) vẽ lại bằng mã theo hình bao OpenStreetMap, nhìn theo ảnh trên Wikimedia Commons, báo và trang của từng nơi. Màu, chi tiết là phỏng theo, có thể khác thực tế. Dự án không liên kết với trường hay đơn vị nào.

Phông chữ Anton, Be Vietnam Pro, Grenze Gotisch: SIL Open Font License. three.js, earcut, clipper-lib: xem giấy phép của từng dự án.
