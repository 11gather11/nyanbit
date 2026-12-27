-- 6. 注文ごとの合計金額。列は order_id と total。番号の順
select order_lines.order_id, sum(products.price * order_lines.count) as total
from order_lines join products on products.id = order_lines.product_id
group by order_lines.order_id
order by order_lines.order_id;
