import requests
from typing import Optional, Dict, List, Union

class OpenAISDK:
    def __init__(self, api_key: str, base_url: str = "https://api.openai.com/v1"):
        self.api_key = api_key
        self.base_url = base_url
        self.headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }

    def chat_completion(self, messages: List[Dict[str, str]], model: str = "gpt-3.5-turbo", 
                       temperature: float = 0.7, max_tokens: Optional[int] = None, **kwargs) -> Dict:
        """发起聊天补全请求"""
        payload = {
            "model": model,
            "messages": messages,
            "temperature": temperature,
            **kwargs
        }
        if max_tokens:
            payload["max_tokens"] = max_tokens
        
        response = requests.post(f"{self.base_url}/chat/completions", headers=self.headers, json=payload)
        response.raise_for_status()
        return response.json()

    def image_generation(self, prompt: str, n: int = 1, size: str = "1024x1024", 
                         response_format: str = "url", **kwargs) -> Dict:
        """生成图像"""
        payload = {
            "prompt": prompt,
            "n": n,
            "size": size,
            "response_format": response_format,
            **kwargs
        }
        response = requests.post(f"{self.base_url}/images/generations", headers=self.headers, json=payload)
        response.raise_for_status()
        return response.json()

    def create_embedding(self, input: Union[str, List[str]], model: str = "text-embedding-ada-002", **kwargs) -> Dict:
        """生成文本嵌入"""
        payload = {
            "model": model,
            "input": input,
            **kwargs
        }
        response = requests.post(f"{self.base_url}/embeddings", headers=self.headers, json=payload)
        response.raise_for_status()
        return response.json()

    def audio_transcription(self, file_path: str, model: str = "whisper-1", **kwargs) -> Dict:
        """音频转录"""
        with open(file_path, "rb") as f:
            files = {"file": f}
            payload = {"model": model, **kwargs}
            response = requests.post(f"{self.base_url}/audio/transcriptions", 
                                   headers={"Authorization": f"Bearer {self.api_key}"},
                                   files=files, data=payload)
            response.raise_for_status()
            return response.json()

# 使用示例
if __name__ == "__main__":
    sdk = OpenAISDK(api_key="your-api-key")
    # 聊天示例
    response = sdk.chat_completion(messages=[{"role": "user", "content": "Hello!"}])
    print(response.choices[0].message.content)
