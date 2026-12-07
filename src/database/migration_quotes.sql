-- Module: Báo giá (gửi khách trước khi lên đơn bán hàng). Không ảnh hưởng
-- tồn kho hay công nợ — chỉ là một văn bản báo giá độc lập. Khách hàng có
-- thể là khách đã có trong CRM (customer_id) hoặc khách/đối tác mới chưa
-- từng tạo (ghi tự do qua customer_name/address/...). An toàn chạy nhiều lần.

CREATE TABLE IF NOT EXISTS quotes (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    quote_number character varying(50) UNIQUE,
    customer_id uuid REFERENCES customers(id) ON DELETE SET NULL,
    customer_name character varying(255) NOT NULL,
    customer_address text,
    customer_phone character varying(50),
    customer_email character varying(255),
    tax_code character varying(50),
    currency character varying(10) DEFAULT 'VND',
    valid_until date,
    subtotal numeric(15,2) DEFAULT 0 CHECK (subtotal >= 0),
    discount numeric(15,2) DEFAULT 0 CHECK (discount >= 0),
    tax_rate numeric(5,2) DEFAULT 0,
    tax_amount numeric(15,2) DEFAULT 0 CHECK (tax_amount >= 0),
    total numeric(15,2) DEFAULT 0 CHECK (total >= 0),
    notes text,
    user_id uuid REFERENCES users(id) ON DELETE SET NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

CREATE TABLE IF NOT EXISTS quote_items (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    quote_id uuid REFERENCES quotes(id) ON DELETE CASCADE,
    product_id uuid REFERENCES products(id) ON DELETE SET NULL,
    product_name character varying(255) NOT NULL,
    product_sku character varying(100),
    unit character varying(50),
    quantity numeric(10,2) NOT NULL CHECK (quantity > 0),
    unit_price numeric(15,2) NOT NULL DEFAULT 0,
    total numeric(15,2) NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_quotes_customer ON quotes(customer_id);
CREATE INDEX IF NOT EXISTS idx_quote_items_quote ON quote_items(quote_id);

-- Số báo giá dạng BG000001, nối tiếp số lớn nhất hiện có — khớp quy ước
-- đánh số HDxxxxxx/THxxxxxx đã dùng cho hóa đơn bán hàng/phiếu trả hàng.
CREATE OR REPLACE FUNCTION generate_quote_number() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  next_number BIGINT;
BEGIN
  SELECT COALESCE(MAX((substring(quote_number from 3))::bigint), 0) + 1
    INTO next_number
    FROM quotes
    WHERE quote_number ~ '^BG[0-9]+$';
  NEW.quote_number := 'BG' || LPAD(next_number::TEXT, 6, '0');
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS auto_generate_quote_number ON quotes;
CREATE TRIGGER auto_generate_quote_number BEFORE INSERT ON quotes FOR EACH ROW WHEN (new.quote_number IS NULL) EXECUTE FUNCTION generate_quote_number();
