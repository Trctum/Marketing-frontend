"use client";
import { usePathname } from 'next/navigation';

export default function Navigation() {
  const pathname = usePathname();
  
  // ซ่อนแถบเมนูในหน้า survey และ advertisements
  if (pathname === '/survey' || pathname === '/advertisements') {
    return null;
  }

  return (
    <nav className="navbar">
      <div className="container nav-container">
        <div className="logo">
          <span className="logo-text">Aura</span>Estates
        </div>
        <ul className="nav-links">
          <li><a href="/">Home</a></li>
          <li><a href="/#features">Features</a></li>
          <li><a href="/#properties">Properties</a></li>
          <li><a href="/#pricing">Pricing</a></li>
          <li><a href="/#contact">Contact</a></li>
        </ul>
        <a href="/#contact" className="btn btn-primary">Get Started</a>
      </div>
    </nav>
  );
}
