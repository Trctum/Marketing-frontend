"use client";
import Image from 'next/image';
import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
export default function Home() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    interest: 'Buying a Property',
    message: ''
  });
  const [status, setStatus] = useState('');

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('Submitting...');

    try {
      // 1. Save to Supabase
      const { data, error } = await supabase
        .from('leads')
        .insert([
          {
            name: formData.name,
            email: formData.email,
            interest: formData.interest,
            message: formData.message
          }
        ]);

      if (error) throw error;

      // 2. Send to Spring Boot Kafka API
      const response = await fetch('http://localhost:8080/api/marketing/customer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: "0000000000", // Default or you can add phone input
          interest: formData.interest
        }),
      });

      if (!response.ok) throw new Error('Failed to send to backend');

      setStatus('Success! Your message has been sent.');
      setFormData({ name: '', email: '', interest: 'Buying a Property', message: '' });
    } catch (error) {
      console.error('Error saving lead:', error);
      setStatus('Error: Could not save your message.');
    }
  };

  return (
    <main className="main-content">
      {/* Hero Section */}
      <section id="home" className="hero-section">
        <div className="hero-bg">
          <Image src="/hero_bg.png" alt="Luxury Modern Home Exterior" fill style={{ objectFit: 'cover' }} priority />
          <div className="hero-overlay"></div>
        </div>
        <div className="container hero-content">
          <h1 className="hero-title">Discover Your Dream <br /><span className="text-gradient">Luxury Home</span></h1>
          <p className="hero-subtitle">Experience unparalleled elegance and premium real estate properties curated just for you.</p>
          <div className="hero-actions">
            <a href="#properties" className="btn btn-primary btn-lg">Explore Properties</a>
            <a href="#features" className="btn btn-secondary btn-lg">Take Virtual Tour</a>
          </div>
        </div>
      </section>

      {/* Features Section (Virtual Tour) */}
      <section id="features" className="features-section section-padding">
        <div className="container">
          <div className="section-header text-center">
            <h2 className="section-title">Immersive Experience</h2>
            <p className="section-subtitle">Step inside your future home from anywhere in the world with our state-of-the-art virtual tours.</p>
          </div>

          <div className="virtual-tour-container">
            <div className="virtual-tour-image-wrapper">
              <Image src="/virtual_tour.png" alt="Virtual Tour Interface" fill style={{ objectFit: 'cover' }} />
              <div className="play-button-overlay">
                <div className="play-button">
                  <div className="play-triangle"></div>
                </div>
              </div>
            </div>
            <div className="feature-cards">
              <div className="feature-card glass-panel">
                <div className="feature-icon">🔍</div>
                <h3>360° Views</h3>
                <p>Explore every corner of the property with high-definition 360-degree panoramas.</p>
              </div>
              <div className="feature-card glass-panel">
                <div className="feature-icon">📏</div>
                <h3>Accurate Dimensions</h3>
                <p>Get a true sense of space and size with our exact 3D spatial mapping.</p>
              </div>
              <div className="feature-card glass-panel">
                <div className="feature-icon">📱</div>
                <h3>Mobile Ready</h3>
                <p>Take the tour on any device, perfectly optimized for smartphones and tablets.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section id="properties" className="properties-section section-padding bg-darker">
        <div className="container">
          <div className="section-header text-center">
            <h2 className="section-title">Featured Listings</h2>
            <p className="section-subtitle">Handpicked luxury properties that define modern living.</p>
          </div>

          <div className="properties-grid">
            {/* Property Card 1 */}
            <div className="property-card glass-panel">
              <div className="property-image">
                <Image src="/property_1.png" alt="Modern Villa" fill style={{ objectFit: 'cover' }} />
                <div className="property-badge">For Sale</div>
              </div>
              <div className="property-details">
                <h3 className="property-title">Sunset Modern Villa</h3>
                <p className="property-location">Beverly Hills, CA</p>
                <div className="property-features">
                  <span>🛏️ 5 Beds</span>
                  <span>🛁 6 Baths</span>
                  <span>📐 8,500 sqft</span>
                </div>
                <div className="property-footer">
                  <span className="property-price">$12,500,000</span>
                  <a href="#contact" className="btn btn-outline">View Details</a>
                </div>
              </div>
            </div>

            {/* Property Card 2 */}
            <div className="property-card glass-panel">
              <div className="property-image">
                <Image src="/property_2.png" alt="Luxury Apartment" fill style={{ objectFit: 'cover' }} />
                <div className="property-badge">For Rent</div>
              </div>
              <div className="property-details">
                <h3 className="property-title">Skyline Penthouse</h3>
                <p className="property-location">Manhattan, NY</p>
                <div className="property-features">
                  <span>🛏️ 3 Beds</span>
                  <span>🛁 3.5 Baths</span>
                  <span>📐 3,200 sqft</span>
                </div>
                <div className="property-footer">
                  <span className="property-price">$25,000 / mo</span>
                  <a href="#contact" className="btn btn-outline">View Details</a>
                </div>
              </div>
            </div>

            {/* Property Card 3 (Reusing an image or using CSS for variety) */}
            <div className="property-card glass-panel">
              <div className="property-image">
                <Image src="/property_1.png" alt="Cozy Estate" fill style={{ objectFit: 'cover', filter: 'hue-rotate(30deg)' }} />
                <div className="property-badge">For Sale</div>
              </div>
              <div className="property-details">
                <h3 className="property-title">Emerald Estate</h3>
                <p className="property-location">Aspen, CO</p>
                <div className="property-features">
                  <span>🛏️ 6 Beds</span>
                  <span>🛁 7 Baths</span>
                  <span>📐 10,200 sqft</span>
                </div>
                <div className="property-footer">
                  <span className="property-price">$18,750,000</span>
                  <a href="#contact" className="btn btn-outline">View Details</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials-section section-padding">
        <div className="container">
          <div className="section-header text-center">
            <h2 className="section-title">What Our Clients Say</h2>
            <p className="section-subtitle">Trust built on proven excellence and satisfied homeowners.</p>
          </div>
          <div className="testimonials-grid">
            <div className="testimonial-card glass-panel">
              <div className="quote-icon">"</div>
              <p className="testimonial-text">Aura Estates made finding our dream home a breeze. The virtual tours were incredibly accurate, saving us so much time.</p>
              <div className="testimonial-author">
                <div className="author-info">
                  <h4>Sarah Jenkins</h4>
                  <span>Homeowner</span>
                </div>
              </div>
            </div>
            <div className="testimonial-card glass-panel">
              <div className="quote-icon">"</div>
              <p className="testimonial-text">The level of professionalism and the premium selection of properties is unmatched. Highly recommended.</p>
              <div className="testimonial-author">
                <div className="author-info">
                  <h4>Michael Chen</h4>
                  <span>Real Estate Investor</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section
      <section id="pricing" className="pricing-section section-padding bg-darker">
        <div className="container">
          <div className="section-header text-center">
            <h2 className="section-title">Our Services</h2>
            <p className="section-subtitle">Transparent pricing for premium real estate services.</p>
          </div>
          <div className="pricing-grid">
            <div className="pricing-card glass-panel">
              <h3>Basic Listing</h3>
              <div className="price"><span>$</span>999</div>
              <ul className="pricing-features">
                <li>Professional Photography</li>
                <li>Standard Listing Placement</li>
                <li>Basic Marketing Package</li>
                <li>1 Open House Event</li>
              </ul>
              <a href="#contact" className="btn btn-outline w-100">Get Started</a>
            </div>
            <div className="pricing-card glass-panel featured">
              <div className="popular-badge">Most Popular</div>
              <h3>Premium Listing</h3>
              <div className="price"><span>$</span>2,499</div>
              <ul className="pricing-features">
                <li>Everything in Basic</li>
                <li>Full 3D Virtual Tour</li>
                <li>Drone Aerial Footage</li>
                <li>Premium Placement</li>
                <li>Social Media Campaign</li>
              </ul>
              <a href="#contact" className="btn btn-primary w-100">Get Started</a>
            </div>
          </div>
        </div>
      </section> */}

      {/* Agents Section */}
      <section className="agents-section section-padding">
        <div className="container">
          <div className="section-header text-center">
            <h2 className="section-title">Meet Our Experts</h2>
            <p className="section-subtitle">Our top agents are here to guide you every step of the way.</p>
          </div>
          <div className="agents-grid">
            <div className="agent-card glass-panel">
              <div className="agent-image">
                <Image src="/agent_1.png" alt="Agent Profile" fill style={{ objectFit: 'cover' }} />
              </div>
              <div className="agent-details text-center">
                <h3>James Rutherford</h3>
                <p>Senior Luxury Broker</p>
                <div className="agent-contact">
                  <span>✉️ james@aura.com</span>
                </div>
              </div>
            </div>
            <div className="agent-card glass-panel">
              <div className="agent-image">
                <Image src="/agent_1.png" alt="Agent Profile" fill style={{ objectFit: 'cover', filter: 'grayscale(30%) sepia(20%)' }} />
              </div>
              <div className="agent-details text-center">
                <h3>Elena Martinez</h3>
                <p>Investment Specialist</p>
                <div className="agent-contact">
                  <span>✉️ elena@aura.com</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="contact-section section-padding bg-darker">
        <div className="container">
          <div className="contact-wrapper glass-panel">
            <div className="contact-info">
              <h2 className="section-title">Get In Touch</h2>
              <p>Ready to start your journey? Contact us today and let us help you find the perfect property.</p>
              <div className="contact-details">
                <div className="contact-item">
                  <span className="icon">📍</span>
                  <p>123 Luxury Avenue, Bangkok, 10300</p>
                </div>
                <div className="contact-item">
                  <span className="icon">📞</span>
                  <p>+669 123-4567</p>
                </div>
                <div className="contact-item">
                  <span className="icon">✉️</span>
                  <p>contact@auraestates.com</p>
                </div>
              </div>
            </div>
            <div className="contact-form-container">
              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="form-group">
                  <label htmlFor="name">Full Name</label>
                  <input type="text" id="name" placeholder="John Doe" required value={formData.name} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input type="email" id="email" placeholder="john@example.com" required value={formData.email} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label htmlFor="interest">I'm interested in</label>
                  <select id="interest" value={formData.interest} onChange={handleInputChange}>
                    <option>Buying a House</option>
                    <option>Buying a Condo</option>
                    <option>Renting a House</option>
                    <option>Renting a Condominium</option>
                    <option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="message">Message</label>
                  <textarea id="message" rows="4" placeholder="How can we help you?" required value={formData.message} onChange={handleInputChange}></textarea>
                </div>
                <button type="submit" className="btn btn-primary btn-submit">Send Message</button>
                {status && <p style={{ marginTop: '10px', color: status.includes('Error') ? 'red' : 'green' }}>{status}</p>}
              </form>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
