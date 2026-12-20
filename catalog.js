/* K4Toden — bảng giá DÙNG CHUNG cho trình duyệt (window.K4_CATALOG) và server (require).
   Sửa giá ở ĐÂY. Server dùng chính file này để tính giá thành viên khi cấp mã xác minh. */
(function (root) {
  const delta = { label: 'Delta Force', items: [
      { id: 'xu', name: 'Cày xu Delta', desc: 'Bổ sung xu nhanh chóng để sắm trang bị, nâng cấp trải nghiệm trong chế độ Chiến dịch.', price: 5000, unit: '/1m xu' },
      { id: 'cau-ca', name: 'Câu cá', desc: 'Hỗ trợ nâng cấp câu cá theo từng bậc, tiết kiệm thời gian hoàn thành mục tiêu.', price: 5000, unit: '/cấp' },
      { id: 'rank-dong-kc', name: 'Cày rank Đồng → Kim cương', desc: 'Hỗ trợ leo rank từ Đồng lên Kim cương — tiến gần hơn tới thứ hạng bạn mong muốn.', price: 5000 },
      { id: 'rank-kc-cao-thu', name: 'Cày rank Kim cương → Cao thủ', desc: 'Chinh phục mốc Cao thủ với gói hỗ trợ leo rank từ Kim cương.', price: 10000 },
      { id: 'rank-cao-thu-thach-dau', name: 'Cày rank Cao thủ → Thách đấu', desc: 'Bứt phá từ Cao thủ lên Thách đấu, dành cho hành trình chinh phục thứ hạng cao.', price: 15000 },
      { id: 'ket-mua', name: 'Cày két mùa', desc: 'Hỗ trợ hoàn thành Két Mùa, tối ưu thời gian cho mùa giải của bạn.', price: 150000 },
      { id: 'hop-dong-dinh-menh', name: 'Hợp đồng định mệnh', desc: 'Hỗ trợ hoàn thành Hợp đồng Định Mệnh theo nhu cầu.', price: 25000 },
      { id: 'ken-harmonica', name: 'Kèn harmonica', desc: 'Nhận hỗ trợ với vật phẩm Kèn Harmonica — liên hệ để xác nhận thông tin trước khi đặt.', price: 20000 },
      { id: 'ten-lua-phao-hoa', name: 'Tên lửa pháo hoa', desc: 'Hỗ trợ vật phẩm Tên Lửa Pháo Hoa, tạo điểm nhấn cho trải nghiệm trong game.', price: 30000 },
      { id: 'mandelbrick-moi', name: 'Hộp MandelBrick mới', desc: 'Hộp MandelBrick phiên bản mới — chọn số lượng và gửi yêu cầu để được tư vấn.', price: 4000 },
      { id: 'mandelbrick-cu', name: 'Hộp MandelBrick cũ', desc: 'Hộp MandelBrick phiên bản cũ — chọn số lượng phù hợp với nhu cầu.', price: 2000 }
  ]};

  // Giá khách thường: <50k ×2, >=50k ×1.5, làm tròn nghìn. Giá thành viên = giá gốc.
  function publicPrice(base) {
    if (typeof base !== 'number') return base;
    const mult = base < 50000 ? 2 : 1.5;
    return Math.round(base * mult / 1000) * 1000;
  }
  function findItem(id) { return delta.items.find(i => i.id === id) || null; }

  const api = { delta, publicPrice, findItem };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.K4_CATALOG = api;
})(typeof window !== 'undefined' ? window : globalThis);
