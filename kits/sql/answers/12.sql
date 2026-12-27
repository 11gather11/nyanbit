-- 12. 在庫が0の商品を含む、まだ発送していない注文（new）を、取り消し（canceled）にする。ほかの注文は変えない
update orders set status = 'canceled'
where status = 'new' and exists (
  select 1 from order_lines join products on products.id = order_lines.product_id
  where order_lines.order_id = orders.id and products.stock = 0
);
