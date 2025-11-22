import axios from 'axios';

class AIService {
  constructor() {
    // DeepSeek API配置 - 这里应该使用实际的API密钥
    this.apiKey = process.env.DEEPSEEK_API_KEY || 'your-deepseek-api-key';
    this.baseUrl = 'https://api.deepseek.com/v1';
  }

  // 优化问题文本
  async optimizeQuestion(question) {
    try {
      const prompt = `请优化以下问题，使其更清晰、具体且易于理解：${question}`;
      
      const response = await axios.post(
        `${this.baseUrl}/chat/completions`,
        {
          model: "deepseek-chat",
          messages: [
            {
              role: "user",
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 200
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.choices[0].message.content.trim();
    } catch (error) {
      console.error('AI问题优化失败:', error);
      // 返回原始问题作为备选
      return question;
    }
  }

  // 生成投票选项
  async generateOptions(question, existingOptions = []) {
    try {
      let prompt = `为以下问题生成${4 - existingOptions.length}个合理的投票选项：${question}\n`;
      if (existingOptions.length > 0) {
        prompt += `现有选项：${existingOptions.join(', ')}\n`;
      }
      prompt += '请提供简洁、明确且互不重复的选项，每个选项不超过25个字。';

      const response = await axios.post(
        `${this.baseUrl}/chat/completions`,
        {
          model: "deepseek-chat",
          messages: [
            {
              role: "user",
              content: prompt
            }
          ],
          temperature: 0.7,
          max_tokens: 150
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const aiResponse = response.data.choices[0].message.content.trim();
      // 简单解析AI返回的选项（实际应用中可能需要更复杂的解析）
      const newOptions = aiResponse
        .split('\n')
        .map(opt => opt.replace(/^\d+\.\s*/, '').replace(/^[•\-]\s*/, '').trim())
        .filter(opt => opt.length > 0 && opt.length <= 25)
        .slice(0, 4 - existingOptions.length);

      return [...existingOptions, ...newOptions];
    } catch (error) {
      console.error('AI选项生成失败:', error);
      // 返回空数组作为备选
      return existingOptions;
    }
  }

  // 优化选项文本
  async optimizeOptions(question, options) {
    try {
      const prompt = `针对问题"${question}"，请优化以下投票选项，使其更平衡、明确且具有区分度：${options.join(', ')}`;
      
      const response = await axios.post(
        `${this.baseUrl}/chat/completions`,
        {
          model: "deepseek-chat",
          messages: [
            {
              role: "user",
              content: prompt
            }
          ],
          temperature: 0.6,
          max_tokens: 150
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const aiResponse = response.data.choices[0].message.content.trim();
      // 简单解析AI返回的选项
      const optimizedOptions = aiResponse
        .split('\n')
        .map(opt => opt.replace(/^\d+\.\s*/, '').replace(/^[•\-]\s*/, '').trim())
        .filter(opt => opt.length > 0 && opt.length <= 25)
        .slice(0, options.length);

      return optimizedOptions;
    } catch (error) {
      console.error('AI选项优化失败:', error);
      // 返回原始选项作为备选
      return options;
    }
  }
}

export default new AIService();