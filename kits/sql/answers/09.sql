-- 9. 発送した注文の、月ごとの売り上げ。列は month（2027-01 の形）と total。月の順
select to_char(orders.ordered_on, 'YYYY-MM') as month,
  sum(products.price * order_lines.count) as total
from orders
join order_lines on order_lines.order_id = orders.id
join products on products.id = order_lines.product_id
where orders.status = 'shipped'
group by month
order by month;
