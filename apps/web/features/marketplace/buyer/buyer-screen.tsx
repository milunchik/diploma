'use client';

import { marketplaceService } from '../services';
import { AccountPage } from './account-page';
import { CartCheckoutPage } from './cart-checkout-page';
import { CatalogPage } from './catalog-page';
import { HomePage } from './home-page';
import { OrdersPage } from './orders-page';
import { ProductDetailPage } from './product-detail-page';
import { WishlistPage } from './wishlist-page';
import { marketplaceRoutes } from '../navigation/routes';

export function BuyerScreen({
  pathname,
  go,
  liked,
  setLiked,
  saved,
  setSaved,
  cart,
  setCart,
  notify,
}: {
  pathname: string;
  go: (path: string) => void;
  liked: number[];
  setLiked: (v: number[]) => void;
  saved: number[];
  setSaved: (v: number[]) => void;
  cart: number[];
  setCart: (v: number[]) => void;
  notify: (m: string) => void;
}) {
  if (pathname === marketplaceRoutes.home || pathname === '/')
    return (
      <HomePage
        go={go}
        liked={liked}
        setLiked={setLiked}
        saved={saved}
        setSaved={setSaved}
        cart={cart}
        setCart={setCart}
        notify={notify}
      />
    );
  if (pathname.includes('/product/'))
    return (
      <ProductDetailPage
        go={go}
        product={
          marketplaceService.getProductBySlug(
            pathname.split('/').pop() ?? '',
          ) ?? marketplaceService.getProducts()[0]
        }
        liked={liked}
        setLiked={setLiked}
        saved={saved}
        setSaved={setSaved}
        setCart={setCart}
        notify={notify}
      />
    );
  if (pathname === marketplaceRoutes.catalog)
    return (
      <CatalogPage
        go={go}
        liked={liked}
        setLiked={setLiked}
        setCart={setCart}
        notify={notify}
      />
    );
  if (pathname === marketplaceRoutes.wishlist)
    return (
      <WishlistPage
        go={go}
        saved={saved}
        setSaved={setSaved}
        setCart={setCart}
        notify={notify}
      />
    );
  if (
    pathname === marketplaceRoutes.cart ||
    pathname === marketplaceRoutes.checkout
  )
    return (
      <CartCheckoutPage
        path={pathname}
        go={go}
        cart={cart}
        setCart={setCart}
        notify={notify}
      />
    );
  if (pathname === marketplaceRoutes.orders)
    return <OrdersPage notify={notify} />;
  if (pathname.startsWith('/shop/account'))
    return <AccountPage pathname={pathname} notify={notify} />;
  return (
    <HomePage
      go={go}
      liked={liked}
      setLiked={setLiked}
      saved={saved}
      setSaved={setSaved}
      cart={cart}
      setCart={setCart}
      notify={notify}
    />
  );
}
