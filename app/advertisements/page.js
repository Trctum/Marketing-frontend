"use client";
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';

export default function CreateAdvertisement() {
  const [formData, setFormData] = useState({
    propertyId: '',
    location: '',
    original_price: '',
    promotion_detail: '',
    discount_amount: '',
    final_price: '',
    start_date: '',
    end_date: ''
  });
  const [status, setStatus] = useState('');

  // Auto-calculate final price
  useEffect(() => {
    const original = parseFloat(formData.original_price) || 0;
    const discount = parseFloat(formData.discount_amount) || 0;
    if (original > 0) {
      setFormData(prev => ({ ...prev, final_price: (original - discount).toString() }));
    }
  }, [formData.original_price, formData.discount_amount]);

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
        .from('advertisements')
        .insert([
          { 
            property_id: formData.propertyId, 
            location: formData.location, 
            original_price: parseFloat(formData.original_price), 
            promotion_detail: formData.promotion_detail, 
            discount_amount: parseFloat(formData.discount_amount),
            final_price: parseFloat(formData.final_price),
            start_date: formData.start_date,
            end_date: formData.end_date
          }
        ]);

      if (error) throw error;

      // 2. Send to Spring Boot Kafka API
      const response = await fetch('http://localhost:8080/api/marketing/advertisements/announcement', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          propertyId: formData.propertyId,
          location: formData.location,
          original_price: parseFloat(formData.original_price),
          promotion_detail: formData.promotion_detail,
          discount_amount: parseFloat(formData.discount_amount),
          final_price: parseFloat(formData.final_price),
          start_date: formData.start_date,
          end_date: formData.end_date
        }),
      });

      if (!response.ok) throw new Error('Failed to send to backend');

      setStatus('Success! Advertisement has been created and sent to Kafka.');
      setFormData({
        propertyId: '', location: '', original_price: '', promotion_detail: '',
        discount_amount: '', final_price: '', start_date: '', end_date: ''
      });
    } catch (error) {
      console.error('Error saving advertisement:', error);
      setStatus(`Error: ${error.message || 'Could not save advertisement.'}`);
    }
  };

  return (
    <main className="main-content" style={{ padding: '100px 20px', minHeight: '100vh', background: '#0a0a0a' }}>
      <div className="container" style={{ maxWidth: '600px', margin: '0 auto', background: 'rgba(255,255,255,0.05)', padding: '30px', borderRadius: '15px' }}>
        <h2 className="section-title text-center" style={{ marginBottom: '20px' }}>Create New Advertisement</h2>
        
        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="propertyId">Property ID</label>
            <input type="text" id="propertyId" placeholder="e.g. PROP-001" required value={formData.propertyId} onChange={handleInputChange} style={{ width: '100%', padding: '10px', marginBottom: '10px' }} />
          </div>

          <div className="form-group">
            <label htmlFor="location">Location</label>
            <input type="text" id="location" placeholder="e.g. Sukhumvit, Bangkok" required value={formData.location} onChange={handleInputChange} style={{ width: '100%', padding: '10px', marginBottom: '10px' }} />
          </div>

          <div className="form-group" style={{ display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <label htmlFor="original_price">Original Price</label>
              <input type="number" id="original_price" placeholder="e.g. 5000000" required value={formData.original_price} onChange={handleInputChange} style={{ width: '100%', padding: '10px', marginBottom: '10px' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label htmlFor="discount_amount">Discount Amount</label>
              <input type="number" id="discount_amount" placeholder="e.g. 200000" required value={formData.discount_amount} onChange={handleInputChange} style={{ width: '100%', padding: '10px', marginBottom: '10px' }} />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="final_price">Final Price (Auto-calculated)</label>
            <input type="number" id="final_price" readOnly value={formData.final_price} style={{ width: '100%', padding: '10px', marginBottom: '10px', backgroundColor: '#333' }} />
          </div>

          <div className="form-group">
            <label htmlFor="promotion_detail">Promotion Details</label>
            <textarea id="promotion_detail" rows="3" placeholder="e.g. Year-end Sale with free furniture" required value={formData.promotion_detail} onChange={handleInputChange} style={{ width: '100%', padding: '10px', marginBottom: '10px' }}></textarea>
          </div>

          <div className="form-group" style={{ display: 'flex', gap: '10px' }}>
            <div style={{ flex: 1 }}>
              <label htmlFor="start_date">Start Date</label>
              <input type="date" id="start_date" required value={formData.start_date} onChange={handleInputChange} style={{ width: '100%', padding: '10px', marginBottom: '10px' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label htmlFor="end_date">End Date</label>
              <input type="date" id="end_date" required value={formData.end_date} onChange={handleInputChange} style={{ width: '100%', padding: '10px', marginBottom: '10px' }} />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '15px', marginTop: '10px' }}>Save & Announce</button>
          
          {status && <p style={{ marginTop: '15px', textAlign: 'center', color: status.includes('Error') ? '#ff4d4f' : '#52c41a' }}>{status}</p>}
        </form>
      </div>
    </main>
  );
}
