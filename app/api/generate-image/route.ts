import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { prompt, apiKey, imageBase64, mimeType = "image/jpeg", aspectRatio = "1:1" } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required for image generation/editing." }, { status: 400 });
    }

    const resolvedApiKey = apiKey || process.env.GEMINI_API_KEY;
    if (!resolvedApiKey) {
      return NextResponse.json({ error: "Gemini API key is required. Please set it in Settings." }, { status: 400 });
    }

    const ai = new GoogleGenAI({
      apiKey: resolvedApiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    // If an existing image is provided for editing
    if (imageBase64) {
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-image',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    data: imageBase64.replace(/^data:image\/\w+;base64,/, ''),
                    mimeType: mimeType
                  }
                },
                {
                  text: `Edit this image according to the instruction: ${prompt}. Output the modified high quality image.`
                }
              ]
            }
          ]
        });

        // Extract generated image from parts if returned
        for (const candidate of response.candidates || []) {
          for (const part of candidate.content?.parts || []) {
            if (part.inlineData && part.inlineData.data) {
              return NextResponse.json({
                imageUrl: `data:${part.inlineData.mimeType || 'image/jpeg'};base64,${part.inlineData.data}`,
                mimeType: part.inlineData.mimeType || 'image/jpeg'
              });
            }
          }
        }
      } catch (editErr) {
        console.warn("Image editing attempt failed, trying direct generation fallback:", editErr);
      }
    }

    // Direct Image Generation
    const candidateModels = [
      'gemini-3.1-flash-image',
      'gemini-3.1-flash-lite-image'
    ];

    let lastError: any = null;

    for (const modelName of candidateModels) {
      try {
        const response = await ai.models.generateImages({
          model: modelName,
          prompt: prompt,
          config: {
            numberOfImages: 1,
            outputMimeType: 'image/jpeg',
            aspectRatio: aspectRatio as any || '1:1',
          }
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
          const img = response.generatedImages[0];
          const b64 = img.image?.imageBytes;
          if (b64) {
            return NextResponse.json({
              imageUrl: `data:image/jpeg;base64,${b64}`,
              mimeType: 'image/jpeg'
            });
          }
        }
      } catch (err: any) {
        lastError = err;
        console.warn(`Model ${modelName} image generation error:`, err?.message || err);
      }
    }

    throw lastError || new Error("Failed to generate image with available Gemini models.");
  } catch (error: any) {
    console.error("Image Generation Route Error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate image. Please try again." },
      { status: 500 }
    );
  }
}
