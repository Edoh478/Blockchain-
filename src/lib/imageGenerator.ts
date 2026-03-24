import { GoogleGenAI } from "@google/genai";

export async function generateHeroImage() {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3.1-flash-image-preview',
    contents: {
      parts: [
        {
          text: 'A professional, high-tech hero background image for a blockchain academic credential platform. The image should feature a sophisticated, abstract network of glowing digital nodes and interconnected lines (representing blockchain) against a deep navy blue and indigo gradient background. Subtly integrated into the background are elegant, translucent symbols of education like a graduation cap and a diploma scroll. The lighting is cinematic with soft glows and sharp digital highlights. 4k resolution, minimalist, clean, and modern aesthetic.',
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
        imageSize: "1K"
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
}

export async function saveHeroImage(imageData: string) {
  try {
    const response = await fetch('/api/config', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ key: 'hero_image', value: imageData })
    });
    return response.ok;
  } catch (error) {
    console.error("Failed to save hero image:", error);
    return false;
  }
}

export async function getHeroImage() {
  try {
    const response = await fetch('/api/config/hero_image');
    if (response.ok) {
      const data = await response.json();
      return data.value;
    }
  } catch (error) {
    console.error("Failed to get hero image:", error);
  }
  return null;
}
