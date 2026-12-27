-- 11. 注文106の商品の数だけ、在庫を減らす。0より小さくしない
update products
set stock = greatest(0, products.stock - order_lines.count)
from order_lines
where order_lines.product_id = products.id and order_lines.order_id = 106;
