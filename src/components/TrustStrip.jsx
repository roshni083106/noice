import React from 'react';

const ITEMS = [
  {
    num: '01',
    title: 'Free Express Dispatch',
    desc: 'Complimentary delivery on all orders above ₹1,999.',
  },
  {
    num: '02',
    title: '1-Year Official Warranty',
    desc: 'Direct Deep Sound hardware protection across India.',
  },
  {
    num: '03',
    title: '7-Day Easy Replacement',
    desc: 'Hassle-free doorstep pickup for defective items.',
  },
  {
    num: '04',
    title: 'Sound Coins Rewards',
    desc: 'Earn 5% back on every order to save on your next.',
  },
];

export default function TrustStrip() {
  return (
    <section className="ds-trust-section" aria-label="Store guarantees">
      <div className="container">
        <div className="ds-trust-grid">
          {ITEMS.map((item) => (
            <div key={item.num} className="ds-trust-item">
              <span className="ds-trust-num tabular">{item.num}</span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
