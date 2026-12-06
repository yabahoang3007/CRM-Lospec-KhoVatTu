import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, BookA } from "lucide-react";
import { GuideContent } from "../components/guide/GuideContent";
import { GlossaryPanel } from "../components/guide/GlossaryPanel";

export default function GuidePage() {
  return (
    <div className="mx-auto">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Hướng dẫn sử dụng</h1>
        <p className="text-sm text-gray-600">
          Làm quen phần mềm từ đầu và tra cứu nhanh thuật ngữ, chứng từ.
        </p>
      </div>

      <Tabs defaultValue="guide" className="space-y-4">
        <TabsList>
          <TabsTrigger value="guide" className="gap-2">
            <BookOpen className="h-4 w-4" /> Hướng dẫn sử dụng
          </TabsTrigger>
          <TabsTrigger value="glossary" className="gap-2">
            <BookA className="h-4 w-4" /> Từ điển chức năng
          </TabsTrigger>
        </TabsList>

        <TabsContent value="guide">
          <GuideContent />
        </TabsContent>

        <TabsContent value="glossary">
          <GlossaryPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
