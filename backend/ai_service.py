import asyncio
import json
import os
import re
from fastapi import HTTPException
from google import genai
from google.genai import types

def _extract_json(text: str):
    text = text.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text, flags=re.IGNORECASE)
    text = re.sub(r"\s*```$", "", text)
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        start, end = text.find("{"), text.rfind("}")
        if start >= 0 and end > start:
            try:
                return json.loads(text[start:end + 1])
            except json.JSONDecodeError:
                pass
    raise ValueError("The AI returned an unreadable response. Please try again.")

async def generate_json(prompt: str):
    """Send a prompt to Gemini and parse the JSON response, retrying transient capacity errors."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "replace_with_your_api_key":
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is missing. Add GEMINI_API_KEY to backend/.env."
        )
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    client = genai.Client(api_key=api_key)
    config = types.GenerateContentConfig(
        temperature=0.3,
        response_mime_type="application/json",
    )
    last_exc = None
    for attempt in range(3):
        try:
            response = await asyncio.to_thread(
                client.models.generate_content,
                model=model,
                contents=prompt,
                config=config,
            )
            if not response.text:
                raise ValueError("The AI returned an empty response.")
            return _extract_json(response.text)
        except HTTPException:
            raise
        except Exception as exc:
            last_exc = exc
            msg = str(exc)
            is_transient = any(code in msg for code in ("503", "429", "UNAVAILABLE", "RESOURCE_EXHAUSTED"))
            if is_transient and attempt < 2:
                await asyncio.sleep(1.5 * (attempt + 1))
                continue
            raise HTTPException(status_code=502, detail=f"Gemini request failed: {msg}")
    raise HTTPException(status_code=502, detail=f"Gemini request failed: {last_exc}")
