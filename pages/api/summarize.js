import { GoogleGenAI } from '@google/genai';

// **필수 설정:** Vercel 환경 변수에서 API 키를 가져옵니다.
// Vercel 배포 후 설정에서 GEMINI_API_KEY 변수를 추가해야 합니다.
const ai = new GoogleGenAI(process.env.GEMINI_API_KEY);

// 사용자가 요청한 최적화된 프롬프트 구조를 그대로 사용합니다.
const PROMPT_TEMPLATE = (text) => `
[역할] 당신은 소설의 줄거리와 설정 정보를 분석하고 구조화하여 정리하는 전문 편집자입니다.

[요구사항]
1.  **스타일:** 모든 요약은 간결하고 명료한 '-한다.' 체로 작성하십시오.
2.  **구성:** 제공된 텍스트를 분석하여 아래 양식에 맞춰 **하나의 표**만 작성하고, 표 외의 다른 설명이나 부연설명은 일절 작성하지 마십시오.
3.  **내용 분리:**
    * '주요 화차 내용(요약)'에는 소설의 전체 줄거리를 **하나의 단락**으로 응집력 있게 요약하십시오.
    * '설정 및 메모'에는 **인물별 구분을 제외**하고, 사건 배경, 세계관 규칙, 핵심 능력, 인물 관계 등 **중요한 설정 요소만 간결하게** 항목별로 정리하십시오.

[표 양식] (반드시 이 마크다운 표 구조를 사용해야 합니다.)

|구분|내용|
|:---:|:---:|
|**주요 화차 내용(요약)**|소설의 전체 줄거리를 간결하게 요약한다.|
|**장소**|주요 사건이 발생한 모든 장소를 나열한다.|
|**설정 및 메모**|인물의 특성, 관계, 중요한 설정 등을 간결하게 정리한다.|

[입력 텍스트] (요약할 소설 텍스트를 여기에 붙여넣으십시오.)
---
${text}
`;

export default async function handler(req, res) {
  // POST 요청이 아니면 거부
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  // API 키가 설정되지 않은 경우 오류 반환
  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: 'API Key is not configured in environment variables.' });
  }

  const { text } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'Missing story text.' });
  }

  try {
    const prompt = PROMPT_TEMPLATE(text);
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', // 빠르고 효율적인 모델을 사용합니다.
      contents: prompt,
    });
    
    // 마크다운 형식의 텍스트를 반환합니다.
    const summary = response.text;
    
    res.status(200).json({ summary });
  } catch (error) {
    console.error('Gemini API Error:', error);
    res.status(500).json({ error: 'Failed to generate summary from AI model.' });
  }
}