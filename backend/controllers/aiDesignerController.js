const fs = require('fs');
const path = require('path');
const fetch = global.fetch || require('node-fetch');
const buildPrompt = require('../prompts/aiDesignerPrompt');

// Utility: save base64 image to uploads and return relative path
const saveBase64Image = (b64, filename) => {
  const uploadsDir = path.join(__dirname, '..', 'uploads', 'ai-designer');
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
  const filePath = path.join(uploadsDir, filename);
  const buffer = Buffer.from(b64, 'base64');
  fs.writeFileSync(filePath, buffer);
  return `/uploads/ai-designer/${filename}`;
};

const generateImage = async (req, res, next) => {
  try {
    const {
      prompt: userPrompt,
      style,
      imageSize = '1024x1024',
      imageUrl,
      aspect = '1:1',
      variants = 1,
      closeup = false
    } = req.body;

    console.log('aiDesigner request', {
      ip: req.ip,
      body: {
        prompt: userPrompt?.slice?.(0, 200),
        style,
        imageSize,
        aspect,
        variants,
        closeup,
        imageUrl
      }
    });

    if (!userPrompt || !userPrompt.trim()) {
      return res.status(400).json({ message: 'Prompt is required' });
    }

    const finalPrompt = buildPrompt(
      userPrompt,
      style || ' Modern',
      imageUrl,
      { aspect, variants, closeup }
    );

    const GEMINI_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    const OPENAI_KEY = process.env.OPENAI_API_KEY;

    if (!GEMINI_KEY && !OPENAI_KEY) {
      return res.status(500).json({
        message: 'No image API key configured (GEMINI_API_KEY or OPENAI_API_KEY)'
      });
    }

    let imageB64;
    if (GEMINI_KEY) {
      const apiUrl = 'https://generativelanguage.googleapis.com/v1/images:generate';
      const body = {
        prompt: finalPrompt,
        image_format: 'BASE64',
        size: imageSize
      };

      const headers = {
        'Content-Type': 'application/json'
      };
      const useBearer =
        GEMINI_KEY.startsWith('ya29.') || GEMINI_KEY.startsWith('Bearer ');
      const requestUrl = useBearer ? apiUrl : `${apiUrl}?key=${GEMINI_KEY}`;
      if (useBearer) {
        headers.Authorization = `Bearer ${GEMINI_KEY.replace(/^Bearer\s+/i, '')}`;
      }

      const resp = await fetch(requestUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(body)
      });

      if (!resp.ok) {
        const status = resp.status;
        let errText;
        try {
          errText = await resp.text();
        } catch (e) {
          errText = '<failed to read response body>';
        }
        console.error('Gemini API responded with error', {
          status,
          body: errText
        });
        return res.status(status).json({
          message: `Gemini API error: ${status} ${errText}`
        });
      }

      const json = await resp.json();
      console.log('Gemini response shape keys:', Object.keys(json || {}));

      if (json?.candidates?.[0]?.image) {
        imageB64 = json.candidates[0].image;
      } else if (json?.data?.[0]?.b64_json) {
        imageB64 = json.data[0].b64_json;
      } else if (json?.images?.[0]?.b64_json) {
        imageB64 = json.images[0].b64_json;
      } else {
        console.error('Unexpected Gemini response shape', JSON.stringify(json));
        return res.status(500).json({
          message: 'Unexpected response from Gemini image API'
        });
      }
    } else {
      const apiUrl = 'https://api.openai.com/v1/images/generations';
      const resp = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${OPENAI_KEY}`
        },
        body: JSON.stringify({ prompt: finalPrompt, size: imageSize })
      });

      if (!resp.ok) {
        const status = resp.status;
        let errText;
        try {
          errText = await resp.text();
        } catch (e) {
          errText = '<failed to read response body>';
        }
        console.error('OpenAI Images API error', { status, body: errText });
        return res.status(status).json({
          message: `OpenAI Images API error: ${status} ${errText}`
        });
      }

      const json = await resp.json();
      console.log('OpenAI response keys:', Object.keys(json || {}));
      imageB64 = json?.data?.[0]?.b64_json;
      if (!imageB64) {
        console.error('Unexpected OpenAI response shape', JSON.stringify(json));
        return res.status(500).json({
          message: 'Unexpected response from OpenAI image API'
        });
      }
    }

    const filename = `designer_${Date.now()}.png`;
    const relativePath = saveBase64Image(imageB64, filename);
    const host = req.get('host');
    const protocol = req.protocol;
    const url = `${protocol}://${host}${relativePath}`;

    return res.json({ url, path: relativePath });
  } catch (err) {
    console.error('aiDesigner error:', err);
    return next(err);
  }
};

module.exports = { generateImage };