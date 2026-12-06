import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, BookA } from "lucide-react";
import { glossaryTerms } from "../../data/glossaryTerms";

const categoryColors = {
  "Chứng từ": "bg-blue-100 text-blue-700 border-blue-200",
  "Công nợ": "bg-amber-100 text-amber-700 border-amber-200",
  "Khách hàng": "bg-purple-100 text-purple-700 border-purple-200",
  "Sản phẩm & Kho": "bg-emerald-100 text-emerald-700 border-emerald-200",
  Khác: "bg-gray-100 text-gray-700 border-gray-200",
};

/** Tab "Từ điển chức năng" — tra nhanh thuật ngữ/chứng từ dùng trong phần mềm. */
export function GlossaryPanel() {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return glossaryTerms;
    return glossaryTerms.filter(
      (t) =>
        t.term.toLowerCase().includes(q) || t.definition.toLowerCase().includes(q)
    );
  }, [search]);

  const grouped = useMemo(() => {
    const map = new Map();
    filtered.forEach((t) => {
      if (!map.has(t.category)) map.set(t.category, []);
      map.get(t.category).push(t);
    });
    return map;
  }, [filtered]);

  return (
    <div className="space-y-4">
      <Input
        placeholder="Tìm thuật ngữ... (VD: phiếu trả hàng, SKU, ghi nợ)"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        icon={<Search size={20} />}
      />

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <BookA className="h-10 w-10 mx-auto mb-2 opacity-50" />
          Không tìm thấy thuật ngữ phù hợp
        </div>
      ) : (
        Array.from(grouped.entries()).map(([category, terms]) => (
          <div key={category} className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              {category}
            </h3>
            <div className="grid gap-2 md:grid-cols-2">
              {terms.map((t) => (
                <Card key={t.term} className="shadow-none">
                  <CardContent className="p-3 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-gray-900">
                        {t.term}
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-normal ${categoryColors[t.category] || categoryColors.Khác}`}
                      >
                        {t.category}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {t.definition}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
