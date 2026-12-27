-- 8. 一度も注文していないお客さん。列は name。番号の順
select name from customers
where not exists (select 1 from orders where orders.customer_id = customers.id)
order by id;
