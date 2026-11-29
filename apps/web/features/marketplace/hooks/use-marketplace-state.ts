'use client';

import { useState } from 'react';
import type { Role } from '../../../lib/marketplace-data';
import { marketplaceService } from '../services';
import { isRole } from '../navigation/routes';

export function useMarketplaceState(
  pathname: string,
  go: (path: string) => void,
) {
  const [role, setRole] = useState<Role>(() =>
    marketplaceService.getRoleForPath(pathname),
  );
  const [liked, setLiked] = useState<number[]>([3]);
  const [saved, setSaved] = useState<number[]>([1, 4]);
  const [cart, setCart] = useState<number[]>([2]);
  const [toast, setToast] = useState('');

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
    saved,
    setCart,
    setLiked,
    setSaved,
    switchRole,
    toast,
  };
}
