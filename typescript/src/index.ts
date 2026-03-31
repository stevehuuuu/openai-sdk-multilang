import axios from 'axios';
import * as fs from 'fs';
import * as FormData from 'form-data';

interface OpenAISDKConfig {
  apiKey: string;
  baseUrl?: string;
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatCompletionOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  [key: string]: any;
}

interface ImageGenerationOptions {
  n?: number;
  size?: '256x256' | '512x512' | '1024x1024';
  responseFormat?: 'url' | 'b64_json';
  [key: string]: any;
}

interface EmbeddingOptions {
  model?: string;
  [key: string]: any;
}

interface AudioTranscriptionOptions {
  model?: string;
  [key: string]: any;
}

export class OpenAISDK {
  private apiKey: string;
  private baseUrl: string;
  private headers: Record<string, string>;

  constructor(config: OpenAISDKConfig) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl || 'https://api.openai.com/v1';
    this.headers = {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json'
    };
  }

  async chatCompletion(
    messages: ChatMessage[],
    options: ChatCompletionOptions = {}
  ): Promise<any> {
    const payload = {
      model: options.model || 'gpt-3.5-turbo',
      messages,
      temperature: options.temperature || 0.7,
      ...options
    };
    if (options.maxTokens) {
      payload.max_tokens = options.maxTokens;
    }

    const response = await axios.post(
      `${this.baseUrl}/chat/completions`,
      payload,
      { headers: this.headers }
    );
    return response.data;
  }

  async imageGeneration(
    prompt: string,
    options: ImageGenerationOptions = {}
  ): Promise<any> {
    const payload = {
      prompt,
      n: options.n || 1,
      size: options.size || '1024x1024',
      response_format: options.responseFormat || 'url',
      ...options
    };

    const response = await axios.post(
      `${this.baseUrl}/images/generations`,
      payload,
      { headers: this.headers }
    );
    return response.data;
  }

  async createEmbedding(
    input: string | string[],
    options: EmbeddingOptions = {}
  ): Promise<any> {
    const payload = {
      model: options.model || 'text-embedding-ada-002',
      input,
      ...options
    };

    const response = await axios.post(
      `${this.baseUrl}/embeddings`,
      payload,
      { headers: this.headers }
    );
    return response.data;
  }

  async audioTranscription(
    filePath: string,
    options: AudioTranscriptionOptions = {}
  ): Promise<any> {
    const formData = new FormData();
    formData.append('file', fs.createReadStream(filePath));
    formData.append('model', options.model || 'whisper-1');
    
    Object.entries(options).forEach(([key, value]) => {
      formData.append(key, value);
    });

    const response = await axios.post(
      `${this.baseUrl}/audio/transcriptions`,
      formData,
      {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          ...formData.getHeaders()
        }
      }
    );
    return response.data;
  }
}

// 使用示例
// const sdk = new OpenAISDK({ apiKey: 'your-api-key' });
// sdk.chatCompletion([{ role: 'user', content: 'Hello!' }]).then(res => console.log(res.choices[0].message.content));
