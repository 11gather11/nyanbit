-- 2. 1000円より安くて、在庫がある商品。列は name と price。安い順
select name, price from products where price < 1000 and stock > 0 order by price;
