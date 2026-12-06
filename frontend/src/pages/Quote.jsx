import { QuotesList } from "../components/quote/QuotesList";

export default function QuotePage() {
  return (
    <div className="mx-auto">
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Báo giá</h1>
        <p className="text-sm text-gray-600">
          Lập báo giá gửi khách trước khi lên đơn bán hàng.
        </p>
      </div>
      <QuotesList />
    </div>
  );
}
