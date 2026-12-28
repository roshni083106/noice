import React from 'react';
import { ShieldIcon, TruckIcon, RefreshIcon, LockIcon } from './Icons.jsx';

const ITEMS = [
  {
    icon: TruckIcon,
    title: 'Free Standard Delivery',
    text: 'Complimentary shipping across India on orders over ₹1,999.',
  },
  {
    icon: ShieldIcon,
    title: '1-Year Official Warranty',
    text: 'Covered against manufacturing defects with doorstep support.',
  },
  {
    icon: RefreshIcon,
    title: '7-Day Easy Replacement',
    text: 'Quick hassle-free exchange if an item arrives damaged.',
  },
  {
    icon: LockIcon,
    title: 'Secure Checkout',
    text: 'Encrypted card, UPI, and Cash on Delivery payment options.',
  },
];

export default function TrustStrip() {
  return (
    <section className="section section-tight" aria-label="Service guarantees">
      <div className="container trust-grid">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <div className="trust-item" key={item.title}>
              <div className="trust-icon">
                <Icon />
              </div>
              <div>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
