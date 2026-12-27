-- 7. 全部のお客さんと、注文の回数。注文していない人は0。列は name と times。お客さんの番号の順
select customers.name, count(orders.id) as times
from customers left join orders on orders.customer_id = customers.id
group by customers.id, customers.name
order by customers.id;
