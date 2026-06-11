/**
 * Build a detailed prompt for furniture image generation
 * @param {string} instruction - User's design instruction
 * @param {string} style - Furniture style (e.g., ' Modern')
 * @param {string} imageUrl - URL of reference image if uploaded
 * @returns {string} Generated prompt for image generation
 */
const buildPrompt = (instruction, style, imageUrl, options = {}) => {
  const { aspect = '1:1', variants = 1, closeup = false } = options;
  let prompt = '';

  // Base description
  if (style && style !== 'Custom') {
    prompt += `Generate a premium, photorealistic product image in the style of ${style}. `;
  } else {
    prompt += `Generate a premium, photorealistic furniture product image. `;
  }

  if (instruction && instruction.trim()) {
    prompt += `Design brief: ${instruction.trim()}. `;
  }

  // Photography & environment
  prompt += `The image should be ultra-realistic, photographed with professional studio and cinematic lighting, high dynamic range, realistic materials and textures, and suitable for ecommerce and catalog use. `;

  // Composition & aspect
  prompt += `Composition: clean composition, accurate proportions, accurate shadows and reflections. Aspect ratio: ${aspect}. `;

  // Detail & variants
  if (closeup) prompt += `Include at least one close-up detail of materials and stitching. `;
  if (variants > 1) prompt += `Produce ${variants} visually distinct variations while preserving the design intent. `;

  // Materials & quality hints
  prompt += `Materials should read realistically (wood grain, marble veins, metal polish, fabric pile). Use subtle depth-of-field and cinematic rim/ambient lighting for premium look. `;

  if (imageUrl) {
    prompt += `Use the provided reference image as inspiration for form, colors, or material details. `;
  }

  prompt += `Output must be photorealistic, high-resolution, commercial advertising quality, and free of watermarks or text overlays.`;

  return prompt;
};

module.exports = buildPrompt;
