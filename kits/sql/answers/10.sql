-- 10. 取り消し以外の注文で、合計3個より多く売れた商品。列は name と sold。多い順で、同じなら商品の番号の順
select products.name, sum(order_lines.count) as sold
from products
join order_lines on order_lines.product_id = products.id
join orders on orders.id = order_lines.order_id
where orders.status <> 'canceled'
group by products.id, products.name
having sum(order_lines.count) > 3
order by sold desc, products.id;
