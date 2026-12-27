-- 5. 注文と、お客さんの名前。取り消した注文は除く。列は id と name。番号の順
select orders.id, customers.name
from orders join customers on customers.id = orders.customer_id
where orders.status <> 'canceled'
order by orders.id;
