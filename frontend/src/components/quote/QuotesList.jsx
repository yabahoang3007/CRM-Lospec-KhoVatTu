import { useState, useEffect, useCallback } from "react";
import api from "../../config/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, RefreshCw, Printer, Trash2, Plus, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";
import { printQuote } from "./QuotePrinter";
import { QuoteFormDialog } from "./QuoteFormDialog";
import { ConfirmDeleteDialog } from "../ConfirmDeleteDialog";

const formatCurrency = (val) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    val || 0
  );
const formatDate = (val) =>
  val ? new Date(val).toLocaleString("vi-VN") : "---";

/** Trang danh sách & tạo báo giá gửi khách. */
export function QuotesList() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: rows } = await api.get("/quotes");
      setData(rows || []);
    } catch (error) {
      console.error("Fetch quotes error:", error);
      toast.error("Không thể tải danh sách báo giá");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filtered = data.filter(
    (r) =>
      r.quote_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.customer_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePrint = async (row) => {
    try {
      const [{ data: full }, { data: settings }] = await Promise.all([
        api.get(`/quotes/${row.id}`),
        api.get("/settings"),
      ]);
      printQuote({ quote: full, items: full.items, settings });
    } catch (error) {
      toast.error("Không thể in lại báo giá này");
    }
  };

  const confirmDelete = async () => {
    if (!rowToDelete) return;
    setIsDeleting(true);
    try {
      await api.delete(`/quotes/${rowToDelete.id}`);
      toast.success("Đã xóa báo giá");
      setDeleteOpen(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || "Lỗi khi xóa báo giá");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-lg border shadow-sm">
        <Input
          placeholder="Tìm theo số báo giá, tên khách hàng..."
          value={searchTerm}
          icon={<Search size={20} />}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={fetchData} title="Làm mới">
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button variant="default" onClick={() => setIsFormOpen(true)}>
            <Plus className="h-4 w-4" /> Tạo báo giá
          </Button>
        </div>
      </div>

      <Table className="bg-white border border-gray-200 shadow-lg">
        <TableHeader>
          <TableRow className="bg-gray-200">
            <TableHead>Số báo giá</TableHead>
            <TableHead>Khách hàng</TableHead>
            <TableHead>Ngày</TableHead>
            <TableHead>Hiệu lực đến</TableHead>
            <TableHead className="text-right">Tổng tiền</TableHead>
            <TableHead className="text-center">Thao tác</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-10">
                <RefreshCw className="h-6 w-6 animate-spin mx-auto text-emerald-600" />
                Đang tải...
              </TableCell>
            </TableRow>
          ) : filtered.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-10 text-gray-600">
                <FileSpreadsheet className="h-10 w-10 mx-auto mb-2 text-gray-400" />
                Chưa có báo giá nào
              </TableCell>
            </TableRow>
          ) : (
            filtered.map((row) => (
              <TableRow key={row.id} className="hover:bg-gray-100">
                <TableCell className="font-medium text-sm">
                  {row.quote_number}
                </TableCell>
                <TableCell className="text-sm">{row.customer_name}</TableCell>
                <TableCell className="text-sm">{formatDate(row.created_at)}</TableCell>
                <TableCell className="text-sm">
                  {row.valid_until
                    ? new Date(row.valid_until).toLocaleDateString("vi-VN")
                    : "---"}
                </TableCell>
                <TableCell className="text-right text-sm font-medium text-emerald-700">
                  {formatCurrency(row.total)}
                </TableCell>
                <TableCell className="text-center">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-blue-600 hover:bg-blue-100"
                    onClick={() => handlePrint(row)}
                    title="In lại báo giá"
                  >
                    <Printer className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-rose-600 hover:bg-rose-100"
                    onClick={() => {
                      setRowToDelete(row);
                      setDeleteOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>

      <QuoteFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSuccess={fetchData}
      />

      <ConfirmDeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={confirmDelete}
        title="Xóa báo giá?"
        itemName={rowToDelete?.quote_number}
        description="Hành động này không thể hoàn tác."
        loading={isDeleting}
      />
    </div>
  );
}
