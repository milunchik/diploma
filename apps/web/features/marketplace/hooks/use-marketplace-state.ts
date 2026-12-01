'use client';

import { useEffect, useState } from 'react';
import type { Role } from '../../../lib/marketplace-data';
import { marketplaceService } from '../services';
import { isRole } from '../navigation/routes';
import { cartApi, likeApi } from '../services/api-services';

export function useMarketplaceState(
  pathname: string,
  go: (path: string) => void,
) {
  const [role, setRole] = useState<Role>(() =>
    marketplaceService.getRoleForPath(pathname),
  );
  // ProductLike is the single persisted product interaction.
  const [liked, setLiked] = useState<number[]>([]);
  const [cart, setCart] = useState<number[]>([]);
  const [toast, setToast] = useState('');

  useEffect(() => {
    if (role !== 'buyer') return undefined;
    let active = true;
    likeApi.list()
      .then((response) => {
        if (active) setLiked(response.items.map((item) => item.product.id));
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [role]);

  useEffect(() => {
    if (role !== 'buyer') return undefined;
    let active = true;
    cartApi.get()
      .then((response) => {
        if (active) setCart(response.items.map((item) => item.variant.product.id));
      })
      .catch(() => undefined);
    return () => { active = false; };
  }, [role]);

  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };

  const switchRole = (value: string) => {
    if (!isRole(value)) return;
    setRole(value);
    go(value === 'buyer' ? '/shop' : `/${value}`);
  };

  return {
    cart,
    liked,
    notify,
    role,
    setCart,
    setLiked,
    setRole,
    switchRole,
    toast,
  };
}
