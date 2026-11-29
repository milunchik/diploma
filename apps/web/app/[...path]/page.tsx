import { Suspense } from 'react';
import { MarketplaceApp } from '../marketplace-app';

export default function RoutedPage() {
  return (
    <Suspense fallback={null}>
      <MarketplaceApp />
    </Suspense>
  );
}
