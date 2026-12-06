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
import { Loader2, Search, Trash2, PackageX } from "lucide-react";
import { toast } from "sonner";
import { printQuote } from "./QuotePrinter";

const formatCurrency = (val) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    val || 0
  );

/** Form tạo báo giá gửi khách — không ảnh hưởng tồn kho/công nợ. */
export function QuoteFormDialog({ open, onOpenChange, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState({});

  const [customerId, setCustomerId] = useState(null);
  const [customerName, setCustomerName] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [taxCode, setTaxCode] = useState("");
  const [validUntil, setValidUntil] = useState("");
  const [customerSearchTerm, setCustomerSearchTerm] = useState("");
  const [customerResults, setCustomerResults] = useState([]);
  const [customerInputFocused, setCustomerInputFocused] = useState(false);

  const [productSearchTerm, setProductSearchTerm] = useState("");
  const [productResults, setProductResults] = useState([]);
  const [productInputFocused, setProductInputFocused] = useState(false);
  const [searching, setSearching] = useState(false);

  const [items, setItems] = useState([]);
  const [discount, setDiscount] = useState("0");
  const [taxRate, setTaxRate] = useState("0");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    if (open) {
      setCustomerId(null);
      setCustomerName("");
      setCustomerAddress("");
      setCustomerPhone("");
      setCustomerEmail("");
      setTaxCode("");
      setValidUntil("");
      setCustomerSearchTerm("");
      setCustomerResults([]);
      setProductSearchTerm("");
      setProductResults([]);
      setItems([]);
      setDiscount("0");
      setNotes("");
      api
        .get("/settings")
        .then(({ data }) => {
          setSettings(data || {});
          setTaxRate(String(data?.tax_rate || 0));
        })
        .catch(() => {});
    }
  }, [open]);

  useEffect(() => {
    if (!open || !customerSearchTerm.trim()) {
      setCustomerResults([]);
      return;
    }
    const timer = setTimeout(() => {
      api
        .get(`/customers?search=${encodeURIComponent(customerSearchTerm)}`)
        .then(({ data }) => setCustomerResults((data || []).slice(0, 10)))
        .catch(() => setCustomerResults([]));
    }, 300);
    return () => clearTimeout(timer);
  }, [customerSearchTerm, open]);

  useEffect(() => {
    if (!open || !productSearchTerm.trim()) {
      setProductResults([]);
      return;
    }
    setSearching(true);
    const timer = setTimeout(() => {
      api
        .get(`/products?search=${encodeURIComponent(productSearchTerm)}&limit=10`)
        .then(({ data }) => setProductResults(data.data || []))
        .catch(() => setProductResults([]))
        .finally(() => setSearching(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [productSearchTerm, open]);

  const pickCustomer = (c) => {
    setCustomerId(c.id);
    setCustomerName(c.name);
    setCustomerAddress(c.address || "");
    setCustomerPhone(c.phone || "");
    setCustomerEmail(c.email || "");
    setCustomerSearchTerm("");
    setCustomerResults([]);
  };

  const addItem = (product) => {
    if (items.some((it) => it.product_id === product.id)) {
      toast.error("Sản phẩm này đã có trong báo giá");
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
    setProductSearchTerm("");
    setProductResults([]);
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
  const afterDiscount = Math.max(0, subtotal - (Number(discount) || 0));
  const taxAmount = (afterDiscount * (Number(taxRate) || 0)) / 100;
  const total = afterDiscount + taxAmount;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerName.trim())
      return toast.error("Vui lòng nhập tên khách hàng");
    if (items.length === 0) return toast.error("Chưa có sản phẩm nào trong báo giá");
    if (items.some((it) => !it.quantity || Number(it.quantity) <= 0))
      return toast.error("Số lượng phải lớn hơn 0");
    if ((Number(discount) || 0) > subtotal)
      return toast.error("Chiết khấu không được lớn hơn tổng tiền hàng");

    setLoading(true);
    try {
      const payload = {
        customer_id: customerId,
        customer_name: customerName.trim(),
        customer_address: customerAddress || null,
        customer_phone: customerPhone || null,
        customer_email: customerEmail || null,
        tax_code: taxCode || null,
        valid_until: validUntil || null,
        discount: Number(discount) || 0,
        tax_rate: Number(taxRate) || 0,
        notes: notes || null,
        items: items.map((it) => ({
          product_id: it.product_id,
          product_name: it.product_name,
          product_sku: it.product_sku,
          unit: it.unit,
          quantity: Number(it.quantity),
          unit_price: Number(it.unit_price),
        })),
      };

      const { data: quote } = await api.post("/quotes", payload);
      toast.success("Đã tạo báo giá");

      printQuote({
        quote,
        items: payload.items.map((it) => ({
          ...it,
          total: it.quantity * it.unit_price,
        })),
        settings,
      });

      if (onSuccess) onSuccess();
      onOpenChange(false);
    } catch (error) {
      console.error("Error creating quote:", error);
      toast.error(error.response?.data?.message || "Lỗi khi tạo báo giá");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Tạo báo giá</DialogTitle>
          <DialogDescription>
            Lập báo giá gửi khách — không ảnh hưởng tồn kho hay công nợ.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2 relative">
              <Label>Tên khách hàng *</Label>
              <Input
                placeholder="Gõ để tìm khách có sẵn hoặc nhập tên khách mới"
                value={customerName}
                icon={<Search size={18} />}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  setCustomerSearchTerm(e.target.value);
                  setCustomerId(null);
                }}
                onFocus={() => setCustomerInputFocused(true)}
                onBlur={() => setTimeout(() => setCustomerInputFocused(false), 150)}
              />
              {customerInputFocused && customerResults.length > 0 && (
                <div className="absolute z-10 w-full bg-white border rounded-md shadow-lg mt-1 max-h-48 overflow-y-auto">
                  {customerResults.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100"
                      onClick={() => pickCustomer(c)}
                    >
                      {c.name}{" "}
                      <span className="text-gray-400">{c.phone}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <Label>Hiệu lực đến</Label>
              <Input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Địa chỉ</Label>
              <Input
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Mã số thuế</Label>
              <Input value={taxCode} onChange={(e) => setTaxCode(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Điện thoại</Label>
              <Input
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2 relative border-t pt-4">
            <Label>Tìm sản phẩm báo giá (theo tên hoặc mã)</Label>
            <Input
              placeholder="Nhập tên hoặc mã sản phẩm..."
              value={productSearchTerm}
              icon={<Search size={18} />}
              onChange={(e) => setProductSearchTerm(e.target.value)}
              onFocus={() => setProductInputFocused(true)}
              onBlur={() => setTimeout(() => setProductInputFocused(false), 150)}
            />
            {productInputFocused && productSearchTerm && (
              <div className="absolute z-10 w-full bg-white border rounded-md shadow-lg mt-1 max-h-56 overflow-y-auto">
                {searching ? (
                  <div className="p-3 text-sm text-gray-500 flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Đang tìm...
                  </div>
                ) : productResults.length === 0 ? (
                  <div className="p-3 text-sm text-gray-500">Không tìm thấy sản phẩm</div>
                ) : (
                  productResults.map((p) => (
                    <button
                      type="button"
                      key={p.id}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 flex justify-between gap-2"
                      onClick={() => addItem(p)}
                    >
                      <span>
                        {p.name} <span className="text-gray-400">[{p.sku}]</span>
                      </span>
                      <span className="text-gray-600 shrink-0">
                        {formatCurrency(p.price)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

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

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="discount">Chiết khấu</Label>
              <Input
                id="discount"
                type="number"
                min="0"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="taxRate">Thuế GTGT (%)</Label>
              <Input
                id="taxRate"
                type="number"
                min="0"
                max="100"
                value={taxRate}
                onChange={(e) => setTaxRate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Ghi chú</Label>
              <Textarea
                id="notes"
                rows={1}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-between items-center bg-gray-50 border rounded-lg p-3">
            <span className="font-medium">Tổng tiền thanh toán</span>
            <span className="text-lg font-bold text-emerald-700">
              {formatCurrency(total)}
            </span>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Hủy bỏ
            </Button>
            <Button variant="default" type="submit" disabled={loading}>
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Lưu & In báo giá
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
