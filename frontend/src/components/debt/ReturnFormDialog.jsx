import { useState, useEffect } from "react";
import api from "../../config/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Search, Trash2, PackageX, FileText } from "lucide-react";
import { toast } from "sonner";
import { printReturnReceipt } from "./ReturnReceiptPrinter";

const formatDateShort = (date) =>
  date
    ? new Date(date).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : "";

const formatCurrency = (val) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    val || 0
  );

const mapOrderItems = (items) =>
  (items || []).map((it) => ({
    product_id: it.product_id,
    product_name: it.product_name,
    product_sku: it.product_sku,
    unit: it.unit,
    unit_price: Number(it.unit_price) || 0,
    quantity: Number(it.quantity) || 1,
  }));

/**
 * Form ghi phiếu trả hàng (khách trả lại sản phẩm) — giảm công nợ + hoàn tồn kho.
 * @param {Object} entity - Khách hàng đang mở { id, name, phone, address, balance }
 * @param {Object} [presetOrder] - Mở sẵn từ 1 hóa đơn cụ thể (bấm "Trả hàng"
 *   ngay trong màn xem lại đơn hàng) — { id, order_number, items }. Bỏ qua
 *   bước chọn hóa đơn, điền sẵn luôn danh sách hàng của đơn đó.
 */
export function ReturnFormDialog({
  open,
  onOpenChange,
  entity,
  presetOrder,
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchFromHistory, setSearchFromHistory] = useState(false);
  const [purchasedProducts, setPurchasedProducts] = useState([]);
  const [inputFocused, setInputFocused] = useState(false);
  const [customerOrders, setCustomerOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [loadingOrderItems, setLoadingOrderItems] = useState(false);
  // Chỉ hiện 1 cách lấy hàng trả tại 1 thời điểm — tránh rối vì vừa có gợi ý
  // hóa đơn, vừa có ô tìm tay cùng lúc trên màn hình.
  const [mode, setMode] = useState("order");
  // Mở từ 1 hóa đơn cụ thể (presetOrder) -> khóa luôn bước chọn hóa đơn,
  // vào thẳng danh sách hàng để trả nhanh; bấm "Đổi hóa đơn khác" mới hiện
  // lại 2 lựa chọn như bình thường.
  const [presetLocked, setPresetLocked] = useState(false);
  const [items, setItems] = useState([]);
  const [discount, setDiscount] = useState("0");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (open) {
      setDiscount("0");
      setNotes("");
      setSearchTerm("");
      setSearchResults([]);
      setPurchasedProducts([]);
      setCustomerOrders([]);
      setMode("order");

      if (presetOrder) {
        setItems(mapOrderItems(presetOrder.items));
        setSelectedOrderId(presetOrder.id);
        setPresetLocked(true);
      } else {
        setItems([]);
        setSelectedOrderId("");
        setPresetLocked(false);
      }

      api
        .get("/settings")
        .then(({ data }) => setSettings(data || {}))
        .catch(() => {});
      if (entity?.id) {
        api
          .get(`/debts/customers/${entity.id}/purchased-products`)
          .then(({ data }) => setPurchasedProducts(data || []))
          .catch(() => {});
        api
          .get("/orders", {
            params: { customer_id: entity.id, status: "completed" },
          })
          .then(({ data }) => {
            const rows = (data || []).slice(0, 30);
            setCustomerOrders(rows);
            // Khách chưa có hóa đơn nào thì chuyển thẳng sang tìm tay, đỡ
            // phải tự bấm qua tab "Tìm sản phẩm thủ công".
            if (rows.length === 0 && !presetOrder) setMode("manual");
          })
          .catch(() => {});
      }
    }
  }, [open, entity?.id, presetOrder?.id]);

  // Chọn 1 hóa đơn cũ của khách -> tự lấy toàn bộ sản phẩm trong hóa đơn đó
  // ra làm gợi ý trả hàng, thay vì phải tìm & thêm thủ công từng món.
  const handleSelectOrder = async (orderId) => {
    setSelectedOrderId(orderId);
    setLoadingOrderItems(true);
    try {
      const { data } = await api.get(`/orders/${orderId}`);
      const orderItems = mapOrderItems(data.items);
      setItems(orderItems);
      toast.success(
        `Đã lấy ${orderItems.length} sản phẩm từ hóa đơn ${data.order_number}`
      );
    } catch (error) {
      console.error(error);
      toast.error("Không lấy được danh sách hàng của hóa đơn này");
    } finally {
      setLoadingOrderItems(false);
    }
  };

  // Ưu tiên gợi ý từ danh sách hàng khách này từng mua; chỉ gọi API tìm
  // kiếm toàn bộ sản phẩm khi không khớp gì trong lịch sử mua của khách.
  useEffect(() => {
    if (!open) {
      setSearchResults([]);
      return;
    }
    const term = searchTerm.trim().toLowerCase();

    if (!term) {
      setSearchFromHistory(true);
      setSearchResults(purchasedProducts.slice(0, 10));
      return;
    }

    const localMatches = purchasedProducts.filter(
      (p) =>
        p.name?.toLowerCase().includes(term) || p.sku?.toLowerCase().includes(term)
    );
    if (localMatches.length > 0) {
      setSearchFromHistory(true);
      setSearchResults(localMatches);
      return;
    }

    setSearchFromHistory(false);
    setSearching(true);
    const timer = setTimeout(() => {
      api
        .get(`/products?search=${encodeURIComponent(searchTerm)}&limit=10`)
        .then(({ data }) => setSearchResults(data.data || []))
        .catch(() => setSearchResults([]))
        .finally(() => setSearching(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, open, purchasedProducts]);

  const addItem = (product) => {
    if (items.some((it) => it.product_id === product.id)) {
      toast.error("Sản phẩm này đã có trong danh sách trả hàng");
      return;
    }
    setItems((prev) => [
      ...prev,
      {
        product_id: product.id,
        product_name: product.name,
        product_sku: product.sku,
        unit: product.unit,
        unit_price: Number(product.price) || 0,
        quantity: 1,
      },
    ]);
    setSearchTerm("");
    setSearchResults([]);
  };

  const updateItem = (productId, field, value) => {
    setItems((prev) =>
      prev.map((it) =>
        it.product_id === productId ? { ...it, [field]: value } : it
      )
    );
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((it) => it.product_id !== productId));
  };

  const subtotal = items.reduce(
    (s, it) => s + Number(it.quantity || 0) * Number(it.unit_price || 0),
    0
  );
  const total = Math.max(0, subtotal - (Number(discount) || 0));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return toast.error("Chưa chọn sản phẩm trả lại");
    if (items.some((it) => !it.quantity || Number(it.quantity) <= 0))
      return toast.error("Số lượng trả phải lớn hơn 0");
    if ((Number(discount) || 0) > subtotal)
      return toast.error(
        "Chiết khấu hoá đơn không được lớn hơn tổng tiền hàng trả lại"
      );

    setLoading(true);
    try {
      const payload = {
        items: items.map((it) => ({
          product_id: it.product_id,
          product_name: it.product_name,
          product_sku: it.product_sku,
          quantity: Number(it.quantity),
          unit_price: Number(it.unit_price),
        })),
        discount: Number(discount) || 0,
        order_id: selectedOrderId || null,
        notes: notes || null,
      };

      const { data: returnDoc } = await api.post(
        `/debts/customers/${entity.id}/returns`,
        payload
      );

      toast.success("Đã ghi phiếu trả hàng");

      const balanceBefore = Number(entity.balance) || 0;
      printReturnReceipt({
        returnDoc,
        items: payload.items.map((it) => ({
          ...it,
          total: it.quantity * it.unit_price,
        })),
        customer: entity,
        settings,
        balanceBefore,
        balanceAfter: balanceBefore - total,
      });

      if (onSuccess) onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error("Error saving return:", error);
      toast.error(error.response?.data?.message || "Lỗi khi lưu phiếu trả hàng");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ghi phiếu trả hàng</DialogTitle>
          <DialogDescription>
            Khách hàng: <strong>{entity?.name}</strong> — Còn phải thu:{" "}
            <strong>{formatCurrency(entity?.balance)}</strong>
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {presetLocked ? (
            <div className="flex items-center justify-between gap-2 rounded-lg border-2 border-emerald-600 bg-emerald-50 px-3 py-2 text-sm">
              <span className="flex items-center gap-1.5 text-emerald-700 font-medium">
                <FileText className="h-4 w-4" /> Đang trả hàng từ hóa đơn{" "}
                {presetOrder?.order_number}
              </span>
              <button
                type="button"
                className="text-emerald-700 underline text-xs shrink-0"
                onClick={() => setPresetLocked(false)}
              >
                Đổi hóa đơn khác / thêm sản phẩm
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <Label>Bước 1 — Chọn cách lấy hàng trả</Label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode("order")}
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg border-2 px-3 py-2 text-sm font-medium transition-colors ${
                    mode === "order"
                      ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <FileText className="h-4 w-4" /> Từ hóa đơn đã mua
                </button>
                <button
                  type="button"
                  onClick={() => setMode("manual")}
                  className={`flex-1 flex items-center justify-center gap-1.5 rounded-lg border-2 px-3 py-2 text-sm font-medium transition-colors ${
                    mode === "manual"
                      ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  <Search className="h-4 w-4" /> Tìm sản phẩm thủ công
                </button>
              </div>
            </div>
          )}

          {!presetLocked && mode === "order" && (
            <div className="space-y-2">
              <Label className="text-gray-600 font-normal">
                Chọn 1 hóa đơn của khách — hệ thống tự điền toàn bộ hàng trong
                hóa đơn đó, chỉnh lại số lượng nếu khách chỉ trả 1 phần.
              </Label>
              {customerOrders.length === 0 ? (
                <div className="text-sm text-gray-500 border rounded-md p-3 bg-gray-50">
                  Khách này chưa có hóa đơn nào đã mua — chuyển sang{" "}
                  <button
                    type="button"
                    className="text-emerald-700 underline"
                    onClick={() => setMode("manual")}
                  >
                    tìm sản phẩm thủ công
                  </button>
                  .
                </div>
              ) : (
                <Select
                  value={selectedOrderId}
                  onValueChange={handleSelectOrder}
                  disabled={loadingOrderItems}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="-- Chọn hóa đơn của khách --" />
                  </SelectTrigger>
                  <SelectContent>
                    {customerOrders.map((o) => (
                      <SelectItem key={o.id} value={o.id}>
                        {o.order_number} — {formatDateShort(o.created_at)} —{" "}
                        {formatCurrency(o.total)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          )}

          {!presetLocked && mode === "manual" && (
            <div className="space-y-2 relative">
              <Label className="text-gray-600 font-normal">
                Gõ tên hoặc mã sản phẩm, bấm vào kết quả để thêm vào danh sách
                trả hàng bên dưới.
              </Label>
              <Input
                placeholder="Nhập tên hoặc mã sản phẩm..."
                value={searchTerm}
                icon={<Search size={18} />}
                onChange={(e) => setSearchTerm(e.target.value)}
                onFocus={() => setInputFocused(true)}
                onBlur={() => setTimeout(() => setInputFocused(false), 150)}
              />
              {(inputFocused || searchTerm) && (
                <div className="absolute z-10 w-full bg-white border rounded-md shadow-lg mt-1 max-h-56 overflow-y-auto">
                  {searching ? (
                    <div className="p-3 text-sm text-gray-500 flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" /> Đang tìm...
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="p-3 text-sm text-gray-500">
                      {searchTerm
                        ? "Không tìm thấy sản phẩm"
                        : "Khách này chưa có lịch sử mua hàng — gõ để tìm toàn bộ sản phẩm"}
                    </div>
                  ) : (
                    <>
                      <div className="px-3 py-1.5 text-xs font-medium text-gray-500 bg-gray-50 sticky top-0">
                        {searchFromHistory
                          ? "Hàng khách này từng mua"
                          : "Tất cả sản phẩm"}
                      </div>
                      {searchResults.map((p) => (
                      <button
                        type="button"
                        key={p.id}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex justify-between gap-2"
                        onClick={() => addItem(p)}
                      >
                        <span>
                          {p.name}{" "}
                          <span className="text-gray-400">[{p.sku}]</span>
                        </span>
                        <span className="text-gray-600 shrink-0">
                          {formatCurrency(p.price)}
                        </span>
                      </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          <Label className="block pt-2">Bước 2 — Danh sách hàng trả</Label>

          <Table className="border">
            <TableHeader>
              <TableRow className="bg-gray-100">
                <TableHead>Sản phẩm</TableHead>
                <TableHead className="w-20">SL</TableHead>
                <TableHead className="w-28">Đơn giá</TableHead>
                <TableHead className="text-right w-28">Thành tiền</TableHead>
                <TableHead className="w-10"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-6 text-gray-500">
                    <PackageX className="h-6 w-6 mx-auto mb-1 text-gray-400" />
                    Chưa có sản phẩm nào — tìm và chọn ở trên
                  </TableCell>
                </TableRow>
              ) : (
                items.map((it) => (
                  <TableRow key={it.product_id}>
                    <TableCell className="text-sm">
                      {it.product_name}
                      <div className="text-xs text-gray-400">{it.product_sku}</div>
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min="1"
                        className="h-8"
                        value={it.quantity}
                        onChange={(e) =>
                          updateItem(it.product_id, "quantity", e.target.value)
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        min="0"
                        className="h-8"
                        value={it.unit_price}
                        onChange={(e) =>
                          updateItem(it.product_id, "unit_price", e.target.value)
                        }
                      />
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {formatCurrency(it.quantity * it.unit_price)}
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="text-rose-600 hover:bg-rose-100 h-8 w-8"
                        onClick={() => removeItem(it.product_id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="discount">Chiết khấu hoá đơn</Label>
              <Input
                id="discount"
                type="number"
                min="0"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Ghi chú</Label>
              <Textarea
                id="notes"
                rows={1}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Lý do trả hàng..."
              />
            </div>
          </div>

          <div className="flex justify-between items-center bg-gray-50 border rounded-lg p-3">
            <span className="font-medium">Tổng giá trị trả hàng</span>
            <span className="text-lg font-bold text-rose-600">
              -{formatCurrency(total)}
            </span>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Hủy bỏ
            </Button>
            <Button variant="default" type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Lưu & In phiếu
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
