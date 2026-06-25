'use client';

import dynamic from 'next/dynamic';

const LiveBackground = dynamic(() => import('@/components/LiveBackground'), {
    ssr: false,
    loading: () => <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: '#000000', zIndex: -1 }} />,
});

export default function ClientLiveBackground() {
    return <LiveBackground />;
}
