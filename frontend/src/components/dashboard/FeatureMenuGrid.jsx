import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { menuItems } from "../../config/menu";
import { useAuth } from "../../context/AuthContext";
import { LayoutGrid } from "lucide-react";

/**
 * Bảng tổng hợp toàn bộ chức năng của phần mềm, giúp truy cập nhanh ngay
 * từ trang Tổng quan — giống một "bảng menu" thay vì phải mở Sidebar hoặc
 * nhớ đường dẫn. Dùng chung danh sách `menuItems` với Sidebar/QuickSearch
 * nên luôn khớp quyền hạn của người dùng đang đăng nhập.
 */
export function FeatureMenuGrid() {
  const navigate = useNavigate();
  const { userProfile } = useAuth();
  const role = userProfile?.role;

  const items = menuItems.filter(
    (item) => !item.roles || item.roles.includes(role)
  );

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <LayoutGrid className="h-4 w-4 text-emerald-600" /> Tất cả chức năng
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 gap-3">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className="flex flex-col items-center justify-center gap-2 p-3 rounded-lg border border-gray-100 bg-white hover:bg-emerald-50 hover:border-emerald-300 transition-colors"
              >
                <Icon className="h-5 w-5 text-emerald-600" />
                <span className="text-xs text-gray-700 text-center leading-tight">
                  {item.name}
                </span>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
