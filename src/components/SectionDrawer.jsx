import React, { useState, useRef, useEffect } from 'react';
import { CloseIcon, MenuIcon } from './Icons.jsx';

export default function SectionDrawer({
  buttonLabel = 'Menu',
  title = 'Navigation',
  subtitle = '',
  avatar = null,
  items = [],
  activeId,
  onSelect,
  footer = null,
}) {
  const [open, setOpen] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef(null);
  const DRAWER_W = 264;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const startDrag = (e) => {
    dragRef.current = { x: e.clientX, moved: false };
    setIsDragging(true);
    setDragOffset(0);
    if (e.currentTarget.setPointerCapture) {
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if unsupported
      }
    }
  };

  const moveDrag = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    if (Math.abs(dx) > 5) dragRef.current.moved = true;
    setDragOffset(Math.min(0, Math.max(-DRAWER_W, dx)));
  };

  const endDrag = () => {
    if (!dragRef.current) return;
    if (dragRef.current.moved && dragOffset < -70) {
      setOpen(false);
    }
    dragRef.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  const activeItem = items.find((i) => i.id === activeId);

  return (
    <div className="section-drawer-trigger-bar">
      <button
        type="button"
        className="menu-toggle-btn"
        aria-expanded={open}
        aria-label={`Open ${title}`}
        onClick={() => setOpen(true)}
      >
        <MenuIcon size={16} />
        <span>{buttonLabel}</span>
      </button>

      {activeItem && (
        <span className="section-drawer-current">
          <activeItem.Icon size={14} />
          <strong>{activeItem.label}</strong>
        </span>
      )}

      {open && (
        <div
          className="sidebar-backdrop"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`side-nav section-side-drawer${open ? ' open' : ''}${
          isDragging ? ' dragging' : ''
        }`}
        style={{
          transform: isDragging
            ? `translateX(${dragOffset}px)`
            : open
            ? 'translateX(0)'
            : 'translateX(-100%)',
        }}
        aria-label={title}
        onPointerDown={(e) => {
          if (open && e.target === e.currentTarget) startDrag(e);
        }}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className="side-nav-brand">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            {avatar}
            <div className="settings-chip-text">
              <strong>{title}</strong>
              {subtitle && <span>{subtitle}</span>}
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label={`Close ${title}`}
            onClick={() => setOpen(false)}
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="side-nav-scroll">
          <nav className="side-nav-group">
            <div className="side-nav-label">Sections</div>
            {items.map(({ id, label, Icon, badge }) => (
              <button
                key={id}
                type="button"
                className={`side-link${activeId === id ? ' active' : ''}`}
                onClick={() => {
                  onSelect(id);
                  setOpen(false);
                }}
              >
                <Icon size={16} />
                <span>{label}</span>
                {badge !== undefined && badge !== null && (
                  <span className="side-count tabular">{badge}</span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {footer && <div className="side-nav-footer">{footer}</div>}
      </aside>
    </div>
  );
}
