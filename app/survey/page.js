"use client";
import React, { useState } from 'react';
import './survey.css';
import { supabase } from '../../lib/supabaseClient';

export default function CustomerSurvey() {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [satisfiedWith, setSatisfiedWith] = useState([]);
  const [otherText, setOtherText] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const checkboxOptions = [
    "ราคา / ความคุ้มค่า",
    "ทำเลที่ตั้ง",
    "การบริการของทีมงาน",
    "ตัวทรัพย์ / คุณภาพ",
    "ขั้นตอนการทำรายการ"
  ];

  const handleCheckboxChange = (option) => {
    if (satisfiedWith.includes(option)) {
      setSatisfiedWith(satisfiedWith.filter(item => item !== option));
    } else {
      setSatisfiedWith([...satisfiedWith, option]);
    }
  };

  const handleOtherCheckboxChange = () => {
    if (satisfiedWith.includes('อื่นๆ')) {
      setSatisfiedWith(satisfiedWith.filter(item => item !== 'อื่นๆ'));
      setOtherText('');
    } else {
      setSatisfiedWith([...satisfiedWith, 'อื่นๆ']);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      alert("กรุณาให้คะแนนความพึงพอใจ");
      return;
    }
    
    setIsSubmitting(true);

    try {
      // 1. Prepare final satisfied list
      let finalSatisfied = [...satisfiedWith];
      if (finalSatisfied.includes('อื่นๆ') && otherText) {
        finalSatisfied = finalSatisfied.filter(item => item !== 'อื่นๆ');
        finalSatisfied.push(`อื่นๆ: ${otherText}`);
      }
      
      const satisfiedStr = finalSatisfied.join(", ");

      // 2. Save to Supabase
      const { data, error } = await supabase
        .from('surveys')
        .insert([
          { 
            rating: rating,
            satisfied_with: satisfiedStr,
            feedback: feedback
          }
        ]);

      if (error) {
        console.error("Supabase Error:", error);
        // We will continue even if Supabase fails (e.g. table not created yet) 
        // to show the Kafka integration still works for the assignment.
      }

      // 3. Send to Spring Boot API
      const response = await fetch('http://localhost:8080/api/marketing/customer/surveys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          saleId: "SALE-001", // Mock Sale ID
          customerId: "CUST-001", // Mock Customer ID
          feedback: feedback,
          satisfiedWith: satisfiedStr,
          rating: rating
        }),
      });

      if (!response.ok) throw new Error('Failed to send to backend');

      // Success
      setIsSubmitted(true);
    } catch (error) {
      console.error('Error submitting survey:', error);
      alert('เกิดข้อผิดพลาดในการส่งข้อมูล');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <main className="survey-container">
        <div className="survey-card" style={{ position: 'relative', overflow: 'hidden' }}>
          <div className="confetti-bg"></div>
          <div className="success-container" style={{ position: 'relative', zIndex: 1 }}>
            <div className="success-icon-wrapper">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <h2 className="success-title">ขอบคุณสำหรับความคิดเห็นของคุณ!</h2>
            <p className="success-subtitle">
              เราขอขอบคุณที่สละเวลาแบ่งปันความคิดเห็น<br/>
              ข้อมูลของคุณจะช่วยให้เราพัฒนาบริการและสร้างประสบการณ์ที่ดียิ่งขึ้นสำหรับคุณ
            </p>
            
            <div className="success-info-box">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#28a745" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10"></circle>
                <polyline points="12 6 12 12 16 14"></polyline>
              </svg>
              <div style={{ color: '#444', fontSize: '13px' }}>
                เราจะนำความคิดเห็นของคุณไปปรับปรุงอย่างต่อเนื่อง<br/>
                หากคุณมีคำถามเพิ่มเติม ทีมงานของเราพร้อมให้บริการเสมอ
              </div>
            </div>
            
            <button className="btn-home" onClick={() => window.location.href = '/'}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
              กลับสู่หน้าหลัก
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="survey-container">
      <div className="survey-card">
        <div className="survey-header">
          <div className="survey-header-icon">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#28a745" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
          </div>
          <h1>Survey – ความคิดเห็นของคุณมีความสำคัญกับเรา</h1>
          <p>ช่วยให้เราพัฒนาบริการและสร้างประสบการณ์ที่ดียิ่งขึ้นสำหรับคุณ (ใช้เวลาเพียง 1-2 นาที)</p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Q1 */}
          <div className="question-group">
            <h3 className="question-title">1. โดยรวมแล้ว คุณพึงพอใจกับประสบการณ์ครั้งนี้แค่ไหน?</h3>
            <div className="star-rating-container">
              <div className="stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span 
                    key={star}
                    className={`star ${star <= (hoverRating || rating) ? 'active' : ''}`}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                  >
                    ★
                  </span>
                ))}
              </div>
              <div className="star-labels">
                <span>ไม่พอใจเลย</span>
                <span>พอใจมาก</span>
              </div>
            </div>
          </div>

          {/* Q2 */}
          <div className="question-group">
            <h3 className="question-title">
              2. อะไรคือสิ่งที่คุณพอใจมากที่สุด? 
              <span className="question-subtitle">(เลือกได้มากกว่า 1 ข้อ)</span>
            </h3>
            <div className="checkbox-grid">
              {checkboxOptions.map((option) => (
                <label key={option} className="checkbox-label">
                  <input 
                    type="checkbox" 
                    className="checkbox-input"
                    checked={satisfiedWith.includes(option)}
                    onChange={() => handleCheckboxChange(option)}
                  />
                  {option}
                </label>
              ))}
              
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="checkbox-label" style={{ marginBottom: satisfiedWith.includes('อื่นๆ') ? '5px' : '0' }}>
                  <input 
                    type="checkbox" 
                    className="checkbox-input"
                    checked={satisfiedWith.includes('อื่นๆ')}
                    onChange={handleOtherCheckboxChange}
                  />
                  อื่นๆ (โปรดระบุ)
                </label>
                {satisfiedWith.includes('อื่นๆ') && (
                  <input 
                    type="text" 
                    className="other-input" 
                    placeholder="ระบุรายละเอียด..."
                    value={otherText}
                    onChange={(e) => setOtherText(e.target.value)}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Q3 */}
          <div className="question-group">
            <h3 className="question-title">3. คุณมีข้อเสนอแนะเพิ่มเติมอย่างไรบ้าง?</h3>
            <div style={{ position: 'relative' }}>
              <textarea 
                className="textarea-input"
                placeholder="พิมพ์ความคิดเห็นของคุณที่นี่..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                maxLength={500}
              ></textarea>
              <div style={{ position: 'absolute', bottom: '15px', right: '15px', fontSize: '12px', color: '#aaa' }}>
                {feedback.length}/500
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="privacy-note">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
            </svg>
            ข้อมูลของคุณจะถูกเก็บเป็นความลับและใช้เพื่อพัฒนาบริการเท่านั้น
          </div>

          <button type="submit" className="btn-submit-survey" disabled={isSubmitting}>
            {isSubmitting ? 'กำลังส่งข้อมูล...' : 'ส่งแบบสอบถาม'}
          </button>
          
          <button type="button" className="btn-skip" onClick={() => window.location.href = '/'}>
            ข้ามแบบสอบถาม
          </button>

        </form>
      </div>
    </main>
  );
}
