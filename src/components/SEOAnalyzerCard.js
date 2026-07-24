import React, { useState, useEffect } from 'react';
import { CCard, CCardHeader, CCardBody, CFormInput, CFormLabel } from '@coreui/react';
import { calculateSEOScore } from '../utils/seoAnalyzer';

const SEOAnalyzerCard = ({ post }) => {
  const [focusKeyword, setFocusKeyword] = useState('');
  const [seoResult, setSeoResult] = useState({ score: 0, checks: [] });

  useEffect(() => {
    // If post metakeywords has a value, try to pre-populate focus keyword with the first tag
    if (post.metakeywords && !focusKeyword) {
      const firstKeyword = post.metakeywords.split(',')[0].trim();
      if (firstKeyword) {
        setFocusKeyword(firstKeyword);
      }
    }
  }, [post.metakeywords]);

  useEffect(() => {
    const result = calculateSEOScore(post, focusKeyword);
    setSeoResult(result);
  }, [post, focusKeyword]);

  const { score, checks } = seoResult;

  // Circular progress calculations
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  // Get color based on score
  const getScoreColor = (val) => {
    if (val >= 80) return '#10b981'; // green-500
    if (val >= 50) return '#f59e0b'; // amber-500
    return '#ef4444'; // red-500
  };

  const getScoreBg = (val) => {
    if (val >= 80) return 'rgba(16, 185, 129, 0.08)';
    if (val >= 50) return 'rgba(245, 158, 11, 0.08)';
    return 'rgba(239, 68, 68, 0.08)';
  };

  return (
    <CCard className="mb-4 seo-score-card" style={{ border: `1px solid ${getScoreColor(score)}` }}>
      <CCardHeader 
        className="text-white d-flex justify-content-between align-items-center"
        style={{ 
          background: `linear-gradient(135deg, ${getScoreColor(score)} 0%, ${score >= 50 ? '#059669' : '#b91c1c'} 100%)`,
          transition: 'background 0.3s ease'
        }}
      >
        <strong>SEO Real-time Score</strong>
        <span className="badge rounded-pill bg-light text-dark font-weight-bold">
          {score >= 80 ? 'Good' : score >= 50 ? 'Medium' : 'Needs Work'}
        </span>
      </CCardHeader>
      <CCardBody style={{ backgroundColor: getScoreBg(score), transition: 'background-color 0.3s ease' }}>
        
        {/* Dynamic Circular Meter */}
        <div className="d-flex justify-content-center align-items-center my-3">
          <div style={{ position: 'relative', width: '90px', height: '90px' }}>
            <svg width="90" height="90" viewBox="0 0 90 90">
              {/* Outer Track */}
              <circle 
                cx="45" 
                cy="45" 
                r={radius} 
                fill="transparent" 
                stroke="#e2e8f0" 
                strokeWidth="6" 
              />
              {/* Animated Progress Bar */}
              <circle 
                cx="45" 
                cy="45" 
                r={radius} 
                fill="transparent" 
                stroke={getScoreColor(score)} 
                strokeWidth="6" 
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform="rotate(-90 45 45)"
                style={{ 
                  transition: 'stroke-dashoffset 0.4s ease, stroke 0.4s ease',
                  transformOrigin: 'center'
                }}
              />
            </svg>
            {/* Center Text */}
            <div 
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column'
              }}
            >
              <span style={{ fontSize: '1.25rem', fontWeight: '800', color: '#1e293b' }}>
                {score}
              </span>
              <span style={{ fontSize: '0.6rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Score
              </span>
            </div>
          </div>
        </div>

        {/* Focus Keyword input */}
        <div className="mb-3">
          <CFormLabel htmlFor="focusKeyword" className="form-label font-weight-bold" style={{ fontSize: '0.8rem' }}>
            Focus Keyword Target
          </CFormLabel>
          <CFormInput
            id="focusKeyword"
            type="text"
            value={focusKeyword}
            onChange={(e) => setFocusKeyword(e.target.value)}
            placeholder="e.g. natural stone tiles"
            size="sm"
            style={{ borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        {/* Checklist */}
        <div>
          <CFormLabel className="form-label" style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>
            SEO Checklist Recommendations
          </CFormLabel>
          <ul style={{ listStyleType: 'none', paddingLeft: 0, margin: 0, fontSize: '0.8rem' }}>
            {checks.map((check) => (
              <li 
                key={check.id} 
                className="d-flex align-items-start mb-2"
                style={{ 
                  color: check.passed ? '#065f46' : '#991b1b',
                  transition: 'color 0.2s ease'
                }}
              >
                <span 
                  style={{ 
                    marginRight: '8px', 
                    fontSize: '1rem', 
                    lineHeight: '1.2',
                    fontWeight: 'bold'
                  }}
                >
                  {check.passed ? '✓' : '⚠'}
                </span>
                <span style={{ lineHeight: '1.4' }}>{check.text}</span>
              </li>
            ))}
          </ul>
        </div>

      </CCardBody>
    </CCard>
  );
};

export default SEOAnalyzerCard;
