import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer, Receipt, PackageCheck } from "lucide-react";

/**
 * Popup "Chọn mẫu in hóa đơn" — khớp đúng luồng chọn mẫu in của KiotViet:
 * 1 nút "In" duy nhất mở popup cho chọn giữa "Mẫu in hóa đơn" (hóa đơn bán
 * hàng đầy đủ) và "Mẫu in xuất kho" (phiếu xuất kho không giá), rồi mới in.
 */
export function PrintTemplateDialog({
  open,
  onOpenChange,
  onPrintInvoice,
  onPrintStockExport,
}) {
  const [template, setTemplate] = useState("invoice");

  useEffect(() => {
    if (open) setTemplate("invoice");
  }, [open]);

  const handlePrint = () => {
    if (template === "invoice") onPrintInvoice?.();
    else onPrintStockExport?.();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Chọn mẫu in hóa đơn</DialogTitle>
        </DialogHeader>

        <div className="flex gap-2 py-2">
          <button
            type="button"
            onClick={() => setTemplate("invoice")}
            className={`flex-1 flex flex-col items-center gap-2 rounded-lg border-2 p-4 text-sm font-medium transition-colors ${
              template === "invoice"
                ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            <Receipt className="h-5 w-5" />
            Mẫu in hóa đơn
          </button>
          <button
            type="button"
            onClick={() => setTemplate("stock_export")}
            className={`flex-1 flex flex-col items-center gap-2 rounded-lg border-2 p-4 text-sm font-medium transition-colors ${
              template === "stock_export"
                ? "border-emerald-600 bg-emerald-50 text-emerald-700"
                : "border-gray-200 text-gray-600 hover:bg-gray-50"
            }`}
          >
            <PackageCheck className="h-5 w-5" />
            Mẫu in xuất kho
          </button>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Bỏ qua
          </Button>
          <Button onClick={handlePrint}>
            <Printer className="h-4 w-4 mr-1" /> In
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
