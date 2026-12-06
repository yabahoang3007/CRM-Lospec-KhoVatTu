import {
  Rocket,
  ShoppingCart,
  PackageMinus,
  HandCoins,
  FileSpreadsheet,
  Warehouse,
  Users,
  BarChart3,
  Settings,
} from "lucide-react";

// Nội dung hướng dẫn sử dụng — nhãn nút/tab trích đúng nguyên văn từ giao
// diện hiện tại để người đọc tìm ra ngay, không bị lệch với phần mềm thật.
export const guideSections = [
  {
    id: "bat-dau",
    title: "Bắt đầu",
    icon: Rocket,
    summary: "Làm quen giao diện trước khi bắt đầu bán hàng.",
    steps: [
      'Menu bên trái liệt kê toàn bộ chức năng: Tổng quan, Khách hàng, Nhà cung cấp, Sản phẩm, Bán hàng, Công nợ & Thu chi, Báo giá, Kho hàng, Chi phí, Cài đặt hệ thống.',
      'Trang "Tổng quan" có khối "Tất cả chức năng" — bấm vào ô nào là đi thẳng tới trang đó, không cần nhớ menu nằm ở đâu.',
      'Góc trên có ô "Tìm kiếm & thao tác nhanh" (phím tắt Ctrl+K) — gõ tên khách hàng, sản phẩm, nhà cung cấp để tìm nhanh, hoặc chọn 1 trong các "Thao tác nhanh" có sẵn.',
    ],
    tips: ["Quên 1 chức năng nằm ở đâu? Bấm Ctrl+K rồi gõ tên — nhanh hơn dò menu."],
  },
  {
    id: "ban-hang",
    title: "Bán hàng (POS)",
    icon: ShoppingCart,
    summary: 'Tạo đơn hàng bán lẻ tại quầy — vào menu "Bán hàng", ở tab "Bán hàng".',
    steps: [
      "Tìm sản phẩm ở ô tìm kiếm phía trên lưới hàng, hoặc bấm trực tiếp vào thẻ sản phẩm để thêm vào giỏ hàng bên phải.",
      "Chỉnh số lượng bằng nút +/- trên từng dòng trong giỏ hàng.",
      'Chọn khách hàng ở ô "Khách hàng" phía trên giỏ hàng nếu bán cho khách quen (để trống = Khách lẻ). Bấm nút "+" cạnh ô chọn khách để thêm khách hàng mới ngay tại đây.',
      "Chọn loại giảm giá nếu có: theo % / theo số tiền / theo mã khuyến mãi.",
      'Bấm "Thanh toán" — chọn hình thức (Tiền mặt / Chuyển khoản / Thẻ), hoặc tick "Ghi nợ (khách chưa thanh toán)" nếu bán chịu (bắt buộc phải chọn khách hàng trước).',
      'Sau khi xác nhận, bấm nút "In" để mở popup "Chọn mẫu in hóa đơn" — chọn "Mẫu in hóa đơn" (đầy đủ giá) hoặc "Mẫu in xuất kho" (không giá, dùng khi giao hàng) rồi in.',
    ],
    tips: [
      'Xem lại đơn cũ ở tab "Lịch sử đơn hàng" — mỗi dòng đều có nút in và nút trả hàng riêng.',
    ],
  },
  {
    id: "tra-hang",
    title: "Trả hàng",
    icon: PackageMinus,
    summary: "Ghi nhận khách trả lại hàng đã mua — giảm công nợ khách và cộng lại tồn kho.",
    steps: [
      'Cách 1 — từ hóa đơn: vào "Bán hàng" > tab "Lịch sử đơn hàng", bấm icon trả hàng (màu vàng) trên dòng hóa đơn, hoặc mở chi tiết đơn rồi bấm "Trả hàng". Hệ thống tự điền sẵn toàn bộ hàng trong hóa đơn đó.',
      'Cách 2 — từ công nợ khách hàng: vào "Công nợ & Thu chi" > tab "Khách hàng", bấm "Xem sổ" trên dòng khách, rồi bấm "Trả hàng".',
      'Ở Bước 1 của form, chọn 1 trong 2 cách lấy hàng trả: "Từ hóa đơn đã mua" hoặc "Tìm sản phẩm thủ công".',
      "Ở Bước 2, chỉnh số lượng/đơn giá nếu khách chỉ trả 1 phần, nhập chiết khấu/ghi chú nếu có.",
      'Bấm "Lưu & In phiếu" — phiếu trả hàng được lưu và in ra ngay.',
    ],
    tips: [
      "Đơn hàng bán lẻ (không gắn khách hàng) không trả hàng theo cách này được — phải có khách hàng cụ thể.",
    ],
  },
  {
    id: "cong-no",
    title: "Công nợ & Thu chi",
    icon: HandCoins,
    summary: "Theo dõi công nợ khách hàng/nhà cung cấp, ghi phiếu thu/chi, xem lại phiếu trả hàng.",
    steps: [
      '3 tab: "Khách hàng" (công nợ phải thu), "Nhà cung cấp" (công nợ phải trả), "Trả hàng" (toàn bộ phiếu trả hàng đã lập).',
      "Mỗi dòng trong danh sách công nợ hiện: Nợ đầu kỳ, Mua/Nhập trong kỳ, Đã thu/Đã trả, Còn phải thu/phải trả.",
      'Bấm "Xem sổ" để mở sổ chi tiết của 1 khách/NCC — ghi phiếu thu (hoặc chi), trả hàng, và xuất Excel sổ công nợ chi tiết (từng hóa đơn, từng dòng hàng) ngay trong màn này.',
    ],
  },
  {
    id: "bao-gia",
    title: "Báo giá",
    icon: FileSpreadsheet,
    summary: "Lập báo giá gửi khách trước khi lên đơn bán hàng — không ảnh hưởng tồn kho hay công nợ.",
    steps: [
      'Vào menu "Báo giá", bấm "Tạo báo giá".',
      "Nhập tên khách hàng (gõ để tìm khách có sẵn, hoặc nhập tên khách mới), địa chỉ, mã số thuế, hiệu lực đến...",
      "Tìm và thêm sản phẩm, chỉnh số lượng/đơn giá, nhập chiết khấu và % thuế GTGT nếu cần.",
      'Bấm "Lưu & In báo giá".',
    ],
  },
  {
    id: "kho-hang",
    title: "Kho hàng",
    icon: Warehouse,
    summary: "Quản lý nhập hàng từ nhà cung cấp, xuất kho thủ công, và cảnh báo tồn kho thấp.",
    steps: [
      '3 tab: "Quản lý nhập kho", "Quản lý xuất kho", "Cảnh báo tồn kho".',
      'Tạo phiếu nhập: bấm "Tạo phiếu nhập" > chọn nhà cung cấp, thêm sản phẩm + số lượng + giá nhập > "Tạo phiếu nhập kho". Phiếu mới tạo ở trạng thái "Chờ xử lý", CHƯA cộng vào tồn kho.',
      'Mở chi tiết phiếu, bấm "Duyệt & Nhập kho" để thực sự cộng tồn kho (không thể hoàn tác).',
      'Tạo phiếu xuất (xuất hủy, xuất dùng nội bộ...) tương tự ở tab "Quản lý xuất kho", cũng cần "Duyệt & Xuất kho" mới thực sự trừ tồn kho.',
      'Tab "Cảnh báo tồn kho" liệt kê sản phẩm sắp hết/hết hàng so với tồn tối thiểu đã cài đặt.',
    ],
    tips: [
      "Bán hàng ở POS tự động trừ tồn kho ngay khi thanh toán — không cần tạo phiếu xuất kho thủ công cho đơn bán lẻ.",
    ],
  },
  {
    id: "danh-muc",
    title: "Khách hàng / Nhà cung cấp / Sản phẩm",
    icon: Users,
    summary: "Quản lý danh sách và xuất Excel.",
    steps: [
      'Mỗi trang đều có nút thêm mới ("Thêm khách hàng" / "Thêm nhà cung cấp" / "Thêm mới") và nút "Xuất Excel" để tải danh sách hiện tại về file.',
      'Trang Khách hàng có thêm bộ lọc "Hạng thành viên" (Đồng/Vàng/Kim Cương) và bấm vào 1 khách để xem hồ sơ + lịch sử mua hàng gần đây.',
      "Trang Sản phẩm có bộ lọc theo Danh mục và Trạng thái (Đang bán/Ngừng bán).",
    ],
  },
  {
    id: "bao-cao",
    title: "Báo cáo & Thống kê",
    icon: BarChart3,
    summary: "Xem doanh thu, lợi nhuận ước tính, top sản phẩm bán chạy theo khoảng thời gian.",
    steps: [
      "Chọn khoảng thời gian ở bộ lọc: Tuần này / 7 ngày qua / 30 ngày qua / Tháng này / Năm nay / Tùy chỉnh.",
      "Xem nhanh 4 chỉ số: Doanh thu, Lợi nhuận ước tính, Khách hàng mới, Cảnh báo tồn kho.",
      "Biểu đồ doanh thu theo ngày và danh sách Top 10 sản phẩm doanh thu cao nhất (đã trừ hàng trả lại).",
      'Bấm "Xuất Excel (CSV)" để tải báo cáo của khoảng thời gian đang chọn.',
    ],
  },
  {
    id: "cai-dat",
    title: "Cài đặt hệ thống",
    icon: Settings,
    summary: "Chỉ tài khoản admin mới thấy menu này.",
    steps: [
      '"Thông tin chung" — tên cửa hàng, địa chỉ, điện thoại... hiện trên mọi hóa đơn in ra.',
      '"Thanh toán" — thuế suất mặc định và thông tin tài khoản ngân hàng (tối đa 2 tài khoản) in trên hóa đơn.',
      '"Phân quyền" — chọn 1 vai trò (nhân viên/quản lý/admin), bật/tắt quyền xem - sửa - xóa cho từng chức năng.',
      '"Dữ liệu" — tải bản sao lưu toàn bộ dữ liệu (JSON), hoặc phục hồi từ file sao lưu.',
    ],
    tips: [
      'Luôn tải 1 bản sao lưu trước khi bấm "Phục hồi dữ liệu" — hành động này sẽ xóa sạch dữ liệu hiện tại.',
    ],
  },
];
