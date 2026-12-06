import { toast } from "sonner";
import {
  buildPrintHeader,
  docSoThanhChu,
  formatDateLong,
} from "../debt/ReturnReceiptPrinter";

const formatCurrency = (value) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    Number(value) || 0
  );

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "";

/**
 * In báo giá — A4, gửi khách trước khi lên đơn bán hàng, khớp mẫu "BÁO GIÁ"
 * gốc của cửa hàng (không có công nợ/chữ ký, chỉ có tổng tiền + bằng chữ).
 * @param {Object} quote - { quote_number, created_at, customer_name, customer_address,
 *   customer_phone, customer_email, tax_code, currency, valid_until, subtotal,
 *   discount, tax_rate, tax_amount, total, notes }
 * @param {Array} items - [{ product_sku, product_name, unit, quantity, unit_price, total }]
 * @param {Object} settings - cài đặt cửa hàng
 */
export const printQuote = ({ quote, items, settings = {} }) => {
  if (!quote) {
    toast.error("Không có thông tin báo giá để in");
    return;
  }

  const printWindow = window.open("", "_blank");
  if (!printWindow) {
    toast.error("Vui lòng cho phép mở cửa sổ bật lên để in");
    return;
  }

  const htmlContent = `
    <html>
      <head>
        <title>Báo giá - ${quote.quote_number}</title>
        <meta charset="UTF-8">
        <style>
          body { font-family: Arial, sans-serif; padding: 24px; max-width: 760px; margin: 0 auto; font-size: 13px; color: #111; }
          .header { display: flex; justify-content: space-between; gap: 16px; border-bottom: 2px solid #111; padding-bottom: 10px; }
          .header .col { flex: 1; font-size: 12px; line-height: 1.5; }
          .header .col b { font-size: 13px; }
          h1 { text-align: center; font-size: 20px; letter-spacing: 1px; margin: 16px 0 14px; }
          .info { display: flex; justify-content: space-between; gap: 24px; margin-bottom: 14px; line-height: 1.8; }
          .info .col { flex: 1; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
          th, td { border: 1px solid #333; padding: 6px 8px; font-size: 12.5px; }
          th { background: #f0f0f0; text-align: center; }
          td.num { text-align: right; }
          td.center { text-align: center; }
          .totals td { border: none; padding: 4px 8px; }
          .totals tr.sum td { border-top: 1px solid #333; font-weight: bold; }
          .totals .label { text-align: right; width: 80%; }
          .totals .value { text-align: right; font-weight: 600; }
          .bang-chu { font-style: italic; margin: 8px 0 20px; }
          @media print { @page { margin: 14mm; } }
        </style>
      </head>
      <body>
        ${buildPrintHeader(settings)}

        <h1>BÁO GIÁ</h1>

        <div class="info">
          <div class="col">
            <b>Tên khách hàng:</b> ${quote.customer_name}<br/>
            ${quote.customer_address ? `<b>Địa chỉ:</b> ${quote.customer_address}<br/>` : ""}
            ${quote.tax_code ? `<b>Mã số thuế:</b> ${quote.tax_code}<br/>` : ""}
            ${quote.customer_phone ? `<b>Điện thoại:</b> ${quote.customer_phone}<br/>` : ""}
            ${quote.customer_email ? `<b>Email:</b> ${quote.customer_email}` : ""}
          </div>
          <div class="col" style="text-align:right">
            <b>Số BG:</b> ${quote.quote_number}<br/>
            <b>Ngày:</b> ${formatDate(quote.created_at)}<br/>
            ${quote.valid_until ? `<b>Hiệu lực đến:</b> ${formatDate(quote.valid_until)}<br/>` : ""}
            <b>Loại tiền:</b> ${quote.currency || "VND"}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width:5%">STT</th>
              <th style="width:12%">Mã hàng</th>
              <th>Tên hàng</th>
              <th style="width:8%">ĐVT</th>
              <th style="width:8%">SL</th>
              <th style="width:14%">Đơn giá</th>
              <th style="width:16%">Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            ${(items || [])
              .map((it, i) => {
                const price = Number(it.unit_price) || 0;
                const qty = Number(it.quantity) || 0;
                return `
              <tr>
                <td class="center">${i + 1}</td>
                <td class="center">${it.product_sku || ""}</td>
                <td>${it.product_name}</td>
                <td class="center">${it.unit || ""}</td>
                <td class="center">${qty}</td>
                <td class="num">${formatCurrency(price)}</td>
                <td class="num">${formatCurrency(price * qty)}</td>
              </tr>
            `;
              })
              .join("")}
          </tbody>
        </table>

        <table class="totals">
          <tr><td class="label">Cộng tiền hàng (Chưa trừ CK)</td><td class="value" style="width:20%">${formatCurrency(quote.subtotal)}</td></tr>
          <tr><td class="label">Số tiền CK</td><td class="value">${formatCurrency(quote.discount)}</td></tr>
          <tr><td class="label">Cộng tiền hàng (Đã trừ CK)</td><td class="value">${formatCurrency(Number(quote.subtotal) - Number(quote.discount))}</td></tr>
          <tr><td class="label">Tiền thuế GTGT${quote.tax_rate ? ` (${quote.tax_rate}%)` : ""}</td><td class="value">${quote.tax_rate ? formatCurrency(quote.tax_amount) : "X"}</td></tr>
          <tr class="sum"><td class="label">Tổng tiền thanh toán</td><td class="value">${formatCurrency(quote.total)}</td></tr>
        </table>

        <div class="bang-chu"><b>Số tiền viết bằng chữ:</b> ${docSoThanhChu(quote.total)}</div>

        ${quote.notes ? `<div><b>Ghi chú:</b> ${quote.notes}</div>` : ""}

        <div style="margin-top:24px; font-size:11px; color:#555;">
          ${formatDateLong(quote.created_at)}
        </div>
      </body>
    </html>
  `;

  printWindow.document.write(htmlContent);
  printWindow.document.close();

  setTimeout(() => {
    printWindow.print();
  }, 500);
};
