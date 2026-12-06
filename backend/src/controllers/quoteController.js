import { pool } from "../config/database.js";

// Danh sách báo giá (mới nhất trước), hỗ trợ tìm theo số báo giá/tên khách
export const getQuotes = async (req, res) => {
  try {
    const { search } = req.query;
    let query = `
      SELECT q.*, u.full_name AS staff_name
      FROM quotes q
      LEFT JOIN users u ON q.user_id = u.id
      WHERE 1=1
    `;
    const params = [];
    let idx = 1;

    if (search) {
      query += ` AND (q.quote_number ILIKE $${idx} OR q.customer_name ILIKE $${idx})`;
      params.push(`%${search}%`);
      idx++;
    }

    query += ` ORDER BY q.created_at DESC`;

    const result = await pool.query(query, params);
    res.status(200).json(result.rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getQuoteDetail = async (req, res) => {
  try {
    const { id } = req.params;
    const quoteRes = await pool.query(
      `SELECT q.*, u.full_name AS staff_name
       FROM quotes q LEFT JOIN users u ON q.user_id = u.id
       WHERE q.id = $1`,
      [id]
    );
    if (quoteRes.rows.length === 0)
      return res.status(404).json({ message: "Báo giá không tồn tại" });

    const itemsRes = await pool.query(
      `SELECT * FROM quote_items WHERE quote_id = $1 ORDER BY id`,
      [id]
    );

    res.status(200).json({ ...quoteRes.rows[0], items: itemsRes.rows });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createQuote = async (req, res) => {
  const client = await pool.connect();
  try {
    const {
      customer_id,
      customer_name,
      customer_address,
      customer_phone,
      customer_email,
      tax_code,
      currency,
      valid_until,
      items,
      discount,
      tax_rate,
      notes,
    } = req.body;
    const userId = req.user.id;

    if (!customer_name || !customer_name.trim())
      return res.status(400).json({ message: "Thiếu tên khách hàng" });
    if (!items || items.length === 0)
      return res.status(400).json({ message: "Báo giá cần ít nhất 1 sản phẩm" });

    await client.query("BEGIN");

    const subtotal = items.reduce(
      (s, it) => s + Number(it.quantity) * Number(it.unit_price),
      0
    );
    const finalDiscount = Number(discount) || 0;
    if (finalDiscount > subtotal) throw new Error("Số tiền chiết khấu không được lớn hơn tổng tiền hàng");
    const afterDiscount = subtotal - finalDiscount;
    const finalTaxRate = Number(tax_rate) || 0;
    const taxAmount = (afterDiscount * finalTaxRate) / 100;
    const total = afterDiscount + taxAmount;

    const quoteRes = await client.query(
      `INSERT INTO quotes
       (customer_id, customer_name, customer_address, customer_phone, customer_email,
        tax_code, currency, valid_until, subtotal, discount, tax_rate, tax_amount, total, notes, user_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
       RETURNING *`,
      [
        customer_id || null,
        customer_name.trim(),
        customer_address || null,
        customer_phone || null,
        customer_email || null,
        tax_code || null,
        currency || "VND",
        valid_until || null,
        subtotal,
        finalDiscount,
        finalTaxRate,
        taxAmount,
        total,
        notes || null,
        userId,
      ]
    );
    const quote = quoteRes.rows[0];

    for (const item of items) {
      const lineTotal = Number(item.quantity) * Number(item.unit_price);
      await client.query(
        `INSERT INTO quote_items (quote_id, product_id, product_name, product_sku, unit, quantity, unit_price, total)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
        [
          quote.id,
          item.product_id || null,
          item.product_name,
          item.product_sku || null,
          item.unit || null,
          item.quantity,
          item.unit_price,
          lineTotal,
        ]
      );
    }

    await client.query("COMMIT");
    res.status(201).json(quote);
  } catch (error) {
    await client.query("ROLLBACK");
    res.status(400).json({ message: error.message });
  } finally {
    client.release();
  }
};

export const deleteQuote = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(
      "DELETE FROM quotes WHERE id = $1 RETURNING id",
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ message: "Báo giá không tồn tại" });
    res.status(200).json({ message: "Đã xóa báo giá" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
