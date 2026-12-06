// Từ điển chức năng & công cụ — giải thích các thuật ngữ, chứng từ dùng
// xuyên suốt phần mềm, để nhân viên mới tra nhanh khi gặp từ lạ.
export const glossaryTerms = [
  {
    term: "Hóa đơn bán hàng (HĐ)",
    category: "Chứng từ",
    definition:
      "Chứng từ ghi nhận 1 đơn bán hàng tại POS, mã dạng HD000001. In ra để giao khách kèm hàng.",
  },
  {
    term: "Phiếu trả hàng (TH)",
    category: "Chứng từ",
    definition:
      "Chứng từ ghi nhận khách trả lại hàng đã mua, mã dạng TH000001. Giảm công nợ khách và cộng lại tồn kho.",
  },
  {
    term: "Phiếu xuất kho",
    category: "Chứng từ",
    definition:
      "Chứng từ giao hàng không ghi giá tiền (chỉ tên hàng, ĐVT, số lượng) — dùng khi giao hàng cho khách, hoặc xuất hủy/dùng nội bộ ở Kho hàng.",
  },
  {
    term: "Phiếu nhập kho",
    category: "Chứng từ",
    definition:
      "Chứng từ ghi nhận hàng nhập về từ nhà cung cấp. Phải \"Duyệt & Nhập kho\" thì tồn kho mới thực sự tăng.",
  },
  {
    term: "Phiếu thu",
    category: "Chứng từ",
    definition: "Chứng từ ghi nhận khách hàng thanh toán tiền — giảm công nợ phải thu.",
  },
  {
    term: "Phiếu chi",
    category: "Chứng từ",
    definition:
      "Chứng từ ghi nhận cửa hàng thanh toán tiền cho nhà cung cấp — giảm công nợ phải trả.",
  },
  {
    term: "Báo giá (BG)",
    category: "Chứng từ",
    definition:
      "Văn bản báo giá gửi khách trước khi chốt đơn — không ảnh hưởng tồn kho hay công nợ.",
  },
  {
    term: "Công nợ",
    category: "Công nợ",
    definition:
      "Số tiền khách hàng còn nợ cửa hàng (phải thu), hoặc cửa hàng còn nợ nhà cung cấp (phải trả).",
  },
  {
    term: "Ghi nợ / Bán chịu",
    category: "Công nợ",
    definition:
      "Bán hàng nhưng khách chưa thanh toán ngay — số tiền đơn hàng được cộng vào công nợ phải thu của khách, bắt buộc phải chọn khách hàng cụ thể.",
  },
  {
    term: "Nợ đầu kỳ / Nợ cuối kỳ",
    category: "Công nợ",
    definition:
      "Số công nợ tại đầu và cuối khoảng thời gian đang xem trong sổ công nợ chi tiết.",
  },
  {
    term: "Khách lẻ",
    category: "Khách hàng",
    definition:
      "Đơn bán hàng không gắn với 1 khách hàng cụ thể nào trong hệ thống — không thể ghi nợ hay trả hàng cho đơn này.",
  },
  {
    term: "Hạng thành viên",
    category: "Khách hàng",
    definition: "Phân hạng khách hàng: Đồng / Vàng / Kim Cương, dùng để lọc danh sách khách hàng.",
  },
  {
    term: "SKU",
    category: "Sản phẩm & Kho",
    definition: "Mã riêng của từng sản phẩm, dùng để tìm kiếm và phân biệt các sản phẩm trùng tên.",
  },
  {
    term: "ĐVT",
    category: "Sản phẩm & Kho",
    definition: "Đơn vị tính của sản phẩm — ví dụ: cái, bộ, mét, kg.",
  },
  {
    term: "Tồn kho tối thiểu",
    category: "Sản phẩm & Kho",
    definition:
      "Ngưỡng cảnh báo — khi tồn kho thực tế xuống dưới mức này, sản phẩm sẽ hiện ở tab \"Cảnh báo tồn kho\".",
  },
  {
    term: "Chiết khấu",
    category: "Khác",
    definition: "Số tiền hoặc tỷ lệ % giảm trừ trên tổng tiền hàng của 1 đơn/phiếu.",
  },
  {
    term: "Mã khuyến mãi",
    category: "Khác",
    definition: "Mã giảm giá nhập ở bước thanh toán POS, được kiểm tra hợp lệ trước khi áp dụng.",
  },
  {
    term: "Bằng chữ",
    category: "Khác",
    definition:
      "Dòng ghi số tiền bằng chữ tiếng Việt in trên hóa đơn/phiếu, theo đúng mẫu kế toán truyền thống.",
  },
  {
    term: "Tra cứu nhanh (Ctrl+K)",
    category: "Khác",
    definition:
      "Ô tìm kiếm nổi ở đầu trang — gõ tên khách/sản phẩm/NCC hoặc chọn nhanh 1 thao tác thường dùng.",
  },
];
