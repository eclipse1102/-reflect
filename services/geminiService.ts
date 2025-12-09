import { GoogleGenAI } from "@google/genai";
import { ReviewEntry } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY not found in environment variables");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const generateReviewInsight = async (review: ReviewEntry): Promise<string> => {
  const ai = getClient();
  if (!ai) return "错误：缺少 API 密钥。请检查您的配置。";

  // Helper to format lists
  const formatList = (items: string[]) => items.length > 0 ? items.map(i => `- ${i}`).join('\n') : "(无)";
  const formatEvents = (events: any[]) => events.length > 0 ? events.map(e => `- ${e.date}: ${e.title}`).join('\n') : "(无)";

  const kissPart = review.kissData ? `
    [KISS 数据]
    Keep (保持):
    ${formatList(review.kissData.keep)}
    
    Improve (改进):
    ${formatList(review.kissData.improve)}
    
    Start (开始):
    ${formatList(review.kissData.start)}
    
    Stop (停止):
    ${formatList(review.kissData.stop)}
  ` : '';

  const graiPart = review.graiData ? `
    [GRAI 数据]
    Goal (目标):
    ${formatList(review.graiData.goal)}
    
    Result (结果):
    ${formatList(review.graiData.result)}
    
    Analysis (分析):
    ${formatList(review.graiData.analysis)}
    
    Insight (洞察):
    ${review.graiData.insight}
  ` : '';

  const commonPart = `
    [基本信息]
    类型: ${review.type === 'Weekly' ? '周复盘' : '月复盘'}
    自我评分: ${review.rating}/10
    一句话总结: ${review.summary}
    
    [关键事件]
    ${formatEvents(review.keyEvents)}

    [时间分配]
    ${review.timeDistribution.map(t => `- ${t.name}: ${t.hours}小时`).join('\n')}
  `;

  const prompt = `
    你是一位世界级的效率教练。我刚刚完成了一次个人复盘。
    请基于以下数据提供简明、鼓舞人心但又具有批判性的分析。
    
    ${commonPart}
    ${kissPart}
    ${graiPart}

    请提供以下输出（使用 Markdown）：
    1. **核心优势**: 强调一个做得好的关键点（基于Keep或Goal达成情况）。
    2. **盲点分析**: 找出数据中的矛盾点或潜在问题（结合评分、时间分配和Review内容）。
    3. **行动建议**: 为${review.type === 'Weekly' ? '下周' : '下个月'}提出一条具体、可执行的建议。

    请务必使用中文回答。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "无法生成洞察。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "抱歉，在分析您的复盘时遇到错误。请稍后再试。";
  }
};