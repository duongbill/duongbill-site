'use client';

import dynamic from 'next/dynamic';
import StoryLoader from '@/components/ScrollRoomDemo/StoryLoader';

// The 3D story is client-only; while its code downloads, show the same loading screen it starts with.
const ScrollRoomDemo = dynamic(() => import('@/components/ScrollRoomDemo/ScrollRoomDemo'), {
  ssr: false,
  loading: () => <StoryLoader progress={0.12} />,
});

export default function HomePage() {
  return <ScrollRoomDemo />;
}
