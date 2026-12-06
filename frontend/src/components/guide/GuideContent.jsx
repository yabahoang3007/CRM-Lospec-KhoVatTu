import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";
import { guideSections } from "../../data/guideSections";

/**
 * Nội dung tab "Hướng dẫn sử dụng": nav bên trái (sticky, tự tô đậm mục
 * đang xem) + toàn bộ nội dung xếp dọc bên phải, giống bố cục trang tài
 * liệu chuyên nghiệp (kiểu docs site) thay vì 1 khối văn bản dài.
 */
export function GuideContent() {
  const [activeId, setActiveId] = useState(guideSections[0]?.id);
  const sectionRefs = useRef({});

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveId(entry.target.id);
        });
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );
    Object.values(sectionRefs.current).forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id) => {
    sectionRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="grid grid-cols-12 gap-4">
      {/* NAV */}
      <nav className="col-span-12 md:col-span-3">
        <div className="sticky top-4 space-y-1 bg-white border rounded-lg p-2 shadow-sm">
          {guideSections.map((s) => {
            const Icon = s.icon;
            const active = activeId === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollTo(s.id)}
                className={`w-full flex items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                  active
                    ? "bg-emerald-50 text-emerald-700 font-medium"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{s.title}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* CONTENT */}
      <div className="col-span-12 md:col-span-9 space-y-4">
        {guideSections.map((s) => {
          const Icon = s.icon;
          return (
            <Card
              key={s.id}
              id={s.id}
              ref={(el) => (sectionRefs.current[s.id] = el)}
              className="scroll-mt-4"
            >
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
                    <Icon className="h-4 w-4" />
                  </span>
                  {s.title}
                </CardTitle>
                <p className="text-sm text-gray-500 pl-10">{s.summary}</p>
              </CardHeader>
              <CardContent className="pl-10 space-y-4">
                <ol className="space-y-2.5">
                  {s.steps.map((step, i) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-700">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-600">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>

                {s.tips?.map((tip, i) => (
                  <div
                    key={i}
                    className="flex gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
                  >
                    <Lightbulb className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
