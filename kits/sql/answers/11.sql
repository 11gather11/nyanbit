-- 11. 注文106の商品の数だけ、在庫（stock）だけを減らす。在庫より多く頼まれていたら、0にする
update products
set stock = greatest(0, products.stock - order_lines.count)
from order_lines
where order_lines.product_id = products.id and order_lines.order_id = 106;
