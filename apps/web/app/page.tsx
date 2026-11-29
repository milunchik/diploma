import { Suspense } from 'react';
import { MarketplaceApp } from './marketplace-app';

export default function HomePage() {
  return (
    <Suspense fallback={null}>
      <MarketplaceApp />
    </Suspense>
  );
}
