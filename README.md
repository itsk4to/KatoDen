# K4Toden 1.1.0 (@itsk4to)

Site tĩnh, không cần build. Khung giao diện theo Vesper: header 3 cột, nav pill (là các tab), hero nằm dưới, thanh số liệu, nền video sóng.
Tab: Bio / Cộng đồng / Dịch vụ / Shop.
- **Dịch vụ**: Role Discord (donate + custom) — đã chuyển từ Shop.
- **Shop**: Delta Force, Khác. Link riêng: `#shop/delta`.

## Sửa nội dung
Mở `script.js`, chỉnh object `CONFIG` ở đầu file: link Discord, TikTok, liên hệ, 3 số liệu (`stats`), sự kiện, shop (Discord roles nằm trong `shop.discord` và hiển thị ở tab Dịch vụ).
Chữ tiêu đề hero nằm trong `index.html` (thẻ `h1`).

## Nền sóng
`index.html` dùng video `bg-video.mp4` nằm cạnh file.

## Deploy
Netlify: kéo thả thư mục vào app.netlify.com/drop. Vercel: `npx vercel`.


## Discord Login (OAuth2)

Site dùng **Implicit Grant** (chạy được trên static site, không cần backend).

### Cách cấu hình
1. Vào [Discord Developer Portal](https://discord.com/developers/applications) → tạo Application mới.
2. Vào **OAuth2** → **Redirects**, thêm URL site của bạn (ví dụ `https://your-site.netlify.app/` hoặc `http://localhost:5500/` khi test).
3. Copy **Client ID**.
4. Mở `script.js`, sửa phần `CONFIG.discord` (**điền `guildId`** để giá thành viên hoạt động):
   ```js
   discord: {
     clientId: '123456789012345678',   // Client ID thật
     redirectUri: '',                  // để trống = tự động dùng domain hiện tại
     scopes: 'identify guilds',
     guildId: 'YOUR_SERVER_ID'         // tuỳ chọn: để kiểm tra thành viên
   },
   ```
5. Deploy lại. Bấm nút **Đăng nhập Discord** trên header sẽ chuyển sang Discord, sau khi đồng ý sẽ quay về và hiện avatar + tên.

> **Lưu ý**: Implicit Grant token nằm trên URL hash. Với site cá nhân/nhỏ thì ổn. Nếu muốn bảo mật hơn (Authorization Code + serverless), có thể dùng Netlify Function sau.


## Hệ thống đặt hàng trên web

Bấm **Mua / Donate / Đặt hàng** sẽ mở form ngay trên web.
Từ 1.0.9, đơn hàng đi qua Netlify Function `netlify/functions/order.js`, hàm này mới gọi Discord webhook.
URL webhook **không còn nằm trong code**. Cài biến môi trường trong Netlify (Site settings → Environment variables):

| Biến | Ý nghĩa |
|---|---|
| `DISCORD_WEBHOOK_URL` | URL webhook **mới** của kênh nhận đơn |
| `DISCORD_GUILD_ID` | ID server Discord, dùng xác minh giá thành viên |
| `ALLOWED_ORIGIN` | (tuỳ chọn) ví dụ `https://k4toden.xyz` |

> Webhook cũ từng nằm công khai trong `script.js` của các bản trước. Hãy **xoá nó trên Discord** (Cài đặt kênh → Tích hợp → Webhook) rồi tạo webhook mới.
> Deploy bằng Git hoặc `npx netlify deploy --prod` (kéo thả thư mục không chạy được function).

## Music player & interaction update
- Floating K4TO Music panel: playlist selector, play/pause, previous/next, volume and local audio-file selection.
- Music panel and floating launcher can be dragged; positions are saved in the browser.
- Desktop pointer aura follows the mouse; disabled on touch devices and when reduced motion is enabled.
- DAWN is linked to the official Delta Force YouTube upload. The supplied copyrighted MP3 is not redistributed in this ZIP; visitors can choose an audio file from their own device in the player.

## Delta Force Gold Mode
- Floating `🔄 Đổi giao diện` button starts just above the copyright area and can be dragged anywhere; its position is saved locally.
- Activating Gold Mode switches the entire site to a black-and-gold palette, replaces the moving video backdrop with the supplied Delta Force artwork, and plays `delta-subrosa-theme.mp3`.
- Turning Gold Mode off restores the previous soundtrack, playback position and play/pause state.
- The same mode can also be selected from the Music Player playlist.
- Artwork and soundtrack are bundled from the files supplied for this update.


## K4Toden 1.0.0 — Release Update
- Project/release name: **K4Toden 1.0.0**.
- Floating vinyl switch uses `delta-original-disc.jpg` in Original Mode (black/white Delta Force artwork).
- In Gold Mode, the vinyl face switches to `delta-gold-disc.jpg`; the site palette and soundtrack switch together.
- Existing shop, Zalo ordering, Discord login, music player, draggable controls and site animations are retained.


## K4Toden 1.0.1 – Music & Disc Fix
- Original mode uses the supplied monochrome Delta Force artwork on the rotating disc.
- Gold mode uses the supplied DAWN gold artwork.
- Default soundtrack `music.mp3` is Delta Force – BEYOND THE STARS.
- Gold mode soundtrack remains `delta-subrosa-theme.mp3`.
- Playback requires a user gesture (press Play) because browsers block automatic audio playback.


## K4Toden 1.0.2 – Original Mode & Music Menu Fix
- Original Mode is forced on every fresh page load; it never starts in Gold Mode.
- The Original vinyl artwork is converted to grayscale and darkened for a black/white disc.
- Removed the old floating purple music launcher. The center label of the vinyl opens the existing music pop-menu instead.
- Clicking the outer record switches between Original and Gold themes; the matching soundtrack is switched/restored with the theme.
- Original soundtrack remains `music.mp3` (BEYOND THE STARS); Gold soundtrack remains `delta-subrosa-theme.mp3` (DAWN).
- Browser autoplay restrictions still require the user to press Play in the vinyl music menu for Original Mode.


## K4Toden 1.0.3 – Autoplay Attempt
- On page load, the site attempts to start the Original Mode soundtrack (`music.mp3`).
- If the browser blocks audible autoplay, playback retries on the first pointer, touch, or keyboard interaction.
- Gold Mode continues to switch to the DAWN soundtrack.
- Note: browsers may prohibit autoplay with sound until a user gesture; this cannot be overridden by website code.


## K4Toden 1.0.4 – Click to Play
- Removed autoplay on initial page load.
- Clicking any website button/link outside the Music Player starts/resumes the active soundtrack.
- Music Player controls retain their own play/pause behavior.
- Original Mode remains the default and uses `music.mp3`; Gold Mode switches to `delta-subrosa-theme.mp3`.


## K4Toden 1.0.5 – Unified Site Effects
- Unified interaction and motion polish across Original (monochrome) and Gold themes.
- Added ambient background drift, panel transitions, button sheen, hover lift/glow, logo and vinyl breathing effects, and scroll progress.
- Gold mode uses warm gold accents; Original mode keeps cool monochrome accents.
- Respects prefers-reduced-motion and limits hover motion on touch screens.


## K4Toden 1.0.6 – Theme Music Resume Fix
- (Đã thay thế ở 1.0.8: mỗi lần đổi theme, bài của theme đích phát lại từ đầu.)
- Rapid repeated theme changes are guarded against stale media metadata callbacks.


## K4Toden 1.0.8 – Theme audio restart
- Đổi theme luôn phát lại bài của theme đích từ đầu.

## K4Toden 1.0.9 – Bảo mật, giá thành viên, nhạc
- **Webhook**: chuyển vào Netlify Function; trình duyệt chỉ gửi đơn + token Discord. Function xác minh token (không tin ID từ trình duyệt), giới hạn độ dài, chặn @mention, ép số lượng 1–99.
- **Giá thành viên**: chỉ người đã đăng nhập **và** ở trong server (`guildId`) mới xem/đặt được; trạng thái thành viên được lấy lại mỗi lần tải trang. Vào thẳng `#shop/delta/member` khi chưa đủ điều kiện sẽ về bảng chọn. Function kiểm tra lại thành viên khi nhận đơn giá thành viên.
- **Nội dung giá**: bỏ câu "giảm 2%" (không khớp cách tính giá khách thường ×2 / ×1,5), thay bằng "bảng giá ưu đãi dành riêng cho thành viên".
- **OAuth**: `state` được lưu và so khớp; đăng nhập xong quay lại đúng trang đang xem; tên Discord không còn chèn bằng innerHTML.
- **Nhạc**: tự phát một lần ở lần bấm đầu tiên; bấm tạm dừng thì không bị bật lại; đổi theme không ép phát nếu đã tạm dừng; hết tải nguồn hai lần khi chọn playlist; thu hồi object URL; sửa lỗi `launcher` chưa khai báo; xoá code chết.
- Cache-bust `?v=` và số phiên bản trong `index.html` đã cập nhật; xoá ảnh role trùng (`role-1/3/4.png`); `saveToken`/logout có try/catch.
- Lưu ý: bảng giá vẫn nằm trong `script.js` nên người dùng kỹ thuật vẫn đọc được; việc kiểm soát nằm ở bước xác minh khi nhận đơn.

## K4Toden 1.1.0 – FX layer (hiệu ứng toàn trang)
Toàn bộ nằm trong `fx.css` + `fx.js` (không sửa code cũ). Muốn tắt hết: xoá 2 dòng nhúng `fx.css` / `fx.js` trong `index.html`.
- **Splash mở trang**: logo K + tia sáng, chỉ chạy lần đầu mỗi phiên.
- **Chữ nghiêng tiêu đề** có ánh kim chạy ngang (bạc ở Original, vàng ở Gold).
- **Thanh sáng trượt** dưới tab đang chọn (desktop).
- **Hạt sáng nền** (canvas) đổi màu theo theme, né con trỏ, tự dừng khi tab ẩn.
- **Parallax nền** theo chuột; **tilt 3D** cho thẻ; **magnetic** cho nút chính (chỉ máy có chuột).
- **Ripple** khi bấm nút.
- **Sóng ánh sáng lan từ đĩa** khi đổi Original ↔ Gold.
- **Đếm số** ở thanh số liệu khi cuộn tới.
- **Đĩa vinyl và equalizer** chỉ chuyển động khi nhạc đang phát.
- Tôn trọng `prefers-reduced-motion` (tắt splash, hạt, sóng, ripple, thanh trượt); trên màn hình cảm ứng chỉ giữ hiệu ứng nhẹ.


## 1.1.1 — Desktop layout polish
- Added a structured desktop footer with aligned brand, navigation and social links.
- Improved desktop hero text contrast and spacing.
- Desktop-only CSS; mobile breakpoints and behavior remain unchanged.


## 1.1.2 — Đặt hàng qua Zalo/Discord, sửa footer
- **Không còn webhook.** Bấm *Đặt hàng / Mua / Donate* mở form nhỏ (tên, số lượng, ghi chú), rồi nút **Nhắn Zalo để đặt hàng** sao chép nội dung đơn và mở chat Zalo `CONFIG.zaloPhone`. Nút **Nhắn qua Discord** chỉ hiện khi `CONFIG.contactUrl` là link thật (hiện vẫn là `your-invite` nên đang ẩn). Khách không cần đăng nhập Discord để đặt; chỉ giá thành viên mới cần.
- Hàm Netlify cũ chuyển vào `extras/netlify-order-webhook/` (không được deploy). Nếu sau này cần webhook, chép lại thành `netlify/functions/order.js` và thêm `netlify.toml`.
- Footer desktop chừa chỗ hai bên nên đĩa vinyl không còn đè chữ.
- Bỏ số phiên bản khỏi `<title>`/mô tả; cache-bust `?v=` lên 1.1.2.


## 1.1.3 — Role Discord đặt qua Discord
- Đơn **role Discord** (tab Dịch vụ, Donate, Mua Role, tab Shop "Khác") mở Discord `CONFIG.contactUrl` (https://discord.gg/itsk4toofficial) và nhắc khách nhắn `katomcvn` hoặc mở ticket. Lời chào: "Xin chào K4TO".
- Đơn **dịch vụ Delta Force** (hợp tác) vẫn đi sang Zalo Đức Béo, lời chào "Xin chào Đức Béo".
- `discordInvite` / `contactUrl` dùng link custom; `discordInviteBackup` giữ link vĩnh viễn https://discord.gg/tSqT5YkkzT để dự phòng.
- Bỏ nút Discord phụ trong form (mỗi loại đơn chỉ có đúng một kênh).

## 1.1.4 — Nhắn riêng trên Discord
- Thêm `CONFIG.discordUserId`. Đơn role Discord có thêm nút **Nhắn riêng cho K4TO trên Discord**, mở `https://discord.com/users/<ID>` (sao chép nội dung đơn trước).

## 1.1.5 — ID server + kênh nhận đơn
- `CONFIG.discord.guildId` = ID server K4TO → đăng nhập Discord xong, người đang ở trong server sẽ xem/đặt được **giá thành viên**.
- Đơn role Discord: khách **đã ở trong server** (đăng nhập Discord) được mở thẳng kênh nhận đơn `CONFIG.ticketChannelUrl`; khách chưa vào server được mở link mời `itsk4toofficial`.

## 1.2.0 — Xác minh giá thành viên (chống giả mạo)
**Vấn đề cũ:** kiểm tra thành viên và bảng giá đều nằm trong trình duyệt, nên ai cũng giả được ("tôi là thành viên") hoặc sửa tin nhắn.

**Cách mới (chỉ áp dụng cho đơn GIÁ THÀNH VIÊN của shop Delta Force):**
1. Khách đăng nhập Discord, bấm Đặt hàng ở trang giá thành viên.
2. Server (`netlify/functions/member-order.js`) tự xác thực token Discord, kiểm tra tài khoản **đang ở trong server** (`1504276198111445164`) và **tự tính giá** từ `catalog.js`. Trình duyệt không gửi giá lên nên không sửa được.
3. Server cấp **mã xác minh có chữ ký** (`K4M....`), gắn vào tin nhắn: tài khoản Discord, sản phẩm, số lượng, giá, thời điểm.
4. Bạn mở `https://<tên-miền>/verify.html`, dán mã → thấy ✓ hợp lệ + thông tin, hoặc ✕ không hợp lệ. Mã sửa/bịa đều bị từ chối.
- **Đơn giá thành viên không có mã hợp lệ = tính giá khách thường.**
- Mã gắn với **tài khoản Discord**, không gắn với Zalo. Nếu khách nhắn bằng Zalo, hãy yêu cầu họ xác nhận đúng tài khoản Discord ghi trong mã (ví dụ nhắn bạn trên Discord) trước khi giảm giá.
- Mã quá 24 giờ được đánh dấu "hết hạn". Mã không kiểm tra được việc người đó có rời server sau khi cấp mã hay không.
- Đơn giá khách thường và đơn role Discord không cần mã.

**Bảng giá giờ nằm ở `catalog.js`** (dùng chung cho web và server). Muốn đổi giá: sửa file này rồi deploy lại.

**Thiết lập (bắt buộc để xác minh chạy):**
1. Deploy bằng **Git (GitHub → Netlify)** hoặc `npx netlify deploy --prod`. Kéo-thả thư mục KHÔNG chạy được Functions.
2. Netlify → Site settings → Environment variables → thêm `ORDER_SECRET` = chuỗi ngẫu nhiên dài (tạo bằng `openssl rand -hex 32`). Giữ bí mật, không đưa vào code.
3. (Tuỳ chọn) `ALLOWED_ORIGIN` = `https://k4toden.xyz`, `DISCORD_GUILD_ID` nếu đổi server.
4. Discord Developer Portal → OAuth2: đã thêm Redirect `https://k4toden.xyz/`.
- Nếu chưa deploy Functions, đơn giá thành viên sẽ báo lỗi và không gửi được (an toàn mặc định). Đơn giá khách thường vẫn dùng bình thường.


## K4Toden 1.2.1 — Shop Verification & Staff Access

### What changed
- `verify.html` is now a private staff portal. It requires a separate shop account; a direct page URL does not grant access.
- Two roles: `admin` (shop owner) and `staff` (shop employee). Both can inspect and confirm member-price codes.
- The admin can create/update employee login credentials and disable employee accounts. Disabling takes effect on the next server request.
- New codes include a unique random nonce, so repeated identical orders still get distinct codes. Unexpired 1.2.0 codes remain readable for backward compatibility.
- Codes are valid for at most 24 hours. Expired codes are rejected, not treated as valid.
- Inspection does not consume a code. The shop operator must click **Confirm order & use code** after checking the order.
- Consumption is stored in the site-wide Netlify Blobs store and uses `onlyIfNew` so concurrent confirmations cannot both succeed.
- A consumed code cannot be used again. If Blobs is unavailable, verification fails closed.
- The API no longer exposes code details to anonymous visitors.

### Required Netlify setup (do this before using the portal)
Deploy with Git or Netlify CLI. A drag-and-drop static deploy does not publish Functions or install the `@netlify/blobs` dependency.

Add these environment variables in Netlify Project configuration → Environment variables:

1. `ORDER_SECRET` — random secret, at least 32 characters (keep your existing value if you already configured it).
2. `SHOP_AUTH_SECRET` — a different random secret, at least 32 characters.
3. `SHOP_ADMIN_USERNAME` — owner login name, 3–24 lowercase letters/numbers/`.`/`_`/`-`.
4. `SHOP_ADMIN_PASSWORD_HASH` — scrypt hash generated below.
5. `SHOP_SITE_ORIGIN` — exact public origin, e.g. `https://k4toden.xyz`.
6. `DISCORD_GUILD_ID` — optional; defaults to the K4TO server ID already in the function.

Generate secrets on your own computer:
- Linux/macOS: `openssl rand -hex 32`
- Windows PowerShell: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

Generate the owner password hash in the project folder:
- `node tools/create-password-hash.js`
- Enter a strong password of at least 12 characters, then copy the printed `scrypt$...` value into `SHOP_ADMIN_PASSWORD_HASH`.
- Do not put the raw admin password or secrets in source files, commit history, screenshots, or chat.

After deploy, open `https://k4toden.xyz/verify.html` and sign in with the admin username/password. From **Quản lý tài khoản nhân viên**, create the employee login and share its username/password privately. The employee can open the same page and sign in with their own account.

### Order handling
1. Staff/owner pastes the customer's `K4M...` code and clicks **Kiểm tra mã**.
2. Check the Discord ID, product, quantity and signed member price. Inspecting does not consume it.
3. After verifying that the customer and order match, click **Xác nhận đơn & dùng mã**.
4. The portal marks the code as used. Any later inspection or confirmation shows that it has already been used.
5. An expired, invalid, or consumed code must not receive member pricing.

### Notes / limits
- Employee passwords are hashed with Node scrypt before storage. The site-wide Blobs store retains employee accounts and used-code markers across deploys.
- `SHOP_AUTH_SECRET` signs HttpOnly, Secure, SameSite=Strict session cookies. Rotating it signs out existing sessions.
- This ZIP has been syntax-checked and tested with a local mock of Netlify Blobs; the real Netlify deployment, environment variables, and live Discord/Netlify integrations still need to be verified on your Netlify site.
- The existing Discord website OAuth flow was not migrated in this update. Its current access-token storage approach remains a separate hardening task.
- Netlify Blobs supports conditional `onlyIfNew` writes; it is key/value persistence, not a full relational database.
