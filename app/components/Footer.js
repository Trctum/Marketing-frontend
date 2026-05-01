"use client";
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();
  
  // ซ่อน Footer ในหน้า survey และ advertisements
  if (pathname === '/survey' || pathname === '/advertisements') {
    return null;
  }

  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-brand">
          <div className="logo">
            <span className="logo-text">Aura</span>Estates
          </div>
          <p>Redefining luxury real estate with trust, transparency, and modern technology.</p>
        </div>
        <div className="footer-links">
          <h3>Quick Links</h3>
          <ul>
            <li><a href="/">Home</a></li>
            <li><a href="/#properties">Featured Listings</a></li>
            <li><a href="/#features">Virtual Tours</a></li>
            <li><a href="/#pricing">Pricing</a></li>
          </ul>
        </div>
        <div className="footer-contact">
          <h3>Contact Us</h3>
          <p>Email: contact@auraestates.com</p>
          <p>Phone: +669 123-4567</p>
          <p>Address: 123 Luxury Avenue, Bangkok 11300</p>
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Aura Estates. All rights reserved.</p>
      </div>
    </footer>
  );
}
