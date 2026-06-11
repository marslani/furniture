import React, { useState } from 'react';
import './AiDesigner.css';
import { aiDesignerAPI } from '../services/api';

export default function AiDesigner() {
  const [prompt, setPrompt] = useState('Luxury 3-seat velvet sofa with brass legs, deep emerald green');
  const [style, setStyle] = useState('Italian Luxury');
  const [preset, setPreset] = useState('Italian Luxury');
  const [aspect, setAspect] = useState('1:1');
  const [variants, setVariants] = useState(1);
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const stylePresets = [
    'Italian Luxury',
    'Modern Luxury',
    'Art Deco',
    'Scandinavian',
    'Minimalist Luxury',
    'Neo Classical',
    'Boutique Luxury',
    'Custom'
  ];

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setImageUrl(null);

    try {
      const resp = await aiDesignerAPI.create({
        prompt,
        style,
        imageSize: '1024x1024',
        aspect,
        variants
      });
      setImageUrl(resp.data.url);
    } catch (err) {
      const msg = err?.response?.data?.message || err.message || String(err);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-designer-page">
      <div className="luxury-bg" />
      <div className="designer-container">
        <div className="designer-header">
          <span className="badge">AI POWERED</span>
          <h1>Luxury AI Designer</h1>
          <p>Create premium furniture, interior, and architectural visualizations with one prompt.</p>
        </div>

        <form onSubmit={submit} className="designer-card">
          <div className="input-group">
            <label>Describe Your Design</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Luxury curved sofa in beige velvet with brass accents..."
            />
          </div>

          <div className="settings-grid">
            <div>
              <label>Style Preset</label>
              <select
                value={preset}
                onChange={(e) => {
                  const value = e.target.value;
                  setPreset(value);
                  if (value !== 'Custom') {
                    setStyle(value);
                  }
                }}
              >
                {stylePresets.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Style</label>
              <input
                type="text"
                value={style}
                onChange={(e) => {
                  setStyle(e.target.value);
                  setPreset('Custom');
                }}
                placeholder="Custom style description"
              />
            </div>

            <div>
              <label>Aspect Ratio</label>
              <select value={aspect} onChange={(e) => setAspect(e.target.value)}>
                <option value="1:1">1:1</option>
                <option value="16:9">16:9</option>
                <option value="4:3">4:3</option>
                <option value="2:3">2:3</option>
              </select>
            </div>

            <div>
              <label>Variants</label>
              <input
                type="number"
                min="1"
                max="5"
                value={variants}
                onChange={(e) => setVariants(Math.max(1, Math.min(5, Number(e.target.value))))}
              />
            </div>
          </div>

          {error && <div className="error">{error}</div>}

          <button className="generate-btn" disabled={loading}>
            {loading ? (
              <>
                <span className="loader" /> Generating Premium Image...
              </>
            ) : (
              'Generate Premium Image'
            )}
          </button>
        </form>

        {imageUrl && (
          <div className="result-card">
            <img src={imageUrl} alt="AI Generated Design" />
            <div className="result-overlay">Generated Successfully</div>
          </div>
        )}
      </div>
    </div>
  );
}
