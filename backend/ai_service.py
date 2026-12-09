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

FALLBACK_MODELS = (
    "gemini-3.5-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.6-flash",
)
RETRYABLE_MARKERS = (
    "503",
    "429",
    "504",
    "404",
    "UNAVAILABLE",
    "RESOURCE_EXHAUSTED",
    "DEADLINE_EXCEEDED",
    "NOT_FOUND",
)


def _is_retryable(error_message: str) -> bool:
    return any(marker in error_message for marker in RETRYABLE_MARKERS)


async def generate_json(prompt: str):
    """Send a prompt to Gemini and parse JSON, falling back across Flash models on spikes."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "replace_with_your_api_key":
        raise HTTPException(
            status_code=503,
            detail="Gemini API key is missing. Add GEMINI_API_KEY to backend/.env."
        )
    primary_model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip() or "gemini-2.5-flash"
    candidates = [primary_model] + [m for m in FALLBACK_MODELS if m != primary_model]
    client = genai.Client(api_key=api_key, http_options=types.HttpOptions(timeout=25000))
    config = types.GenerateContentConfig(
        temperature=0.3,
        response_mime_type="application/json",
    )

    last_msg = ""
    for index, model in enumerate(candidates):
        max_attempts = 2 if index == 0 else 1
        for attempt in range(max_attempts):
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
                last_msg = str(exc)
                if not _is_retryable(last_msg):
                    raise HTTPException(status_code=502, detail=f"Gemini request failed: {last_msg}")
                if attempt + 1 < max_attempts:
                    await asyncio.sleep(1.0)
                    continue
                break

    raise HTTPException(
        status_code=503,
        detail="Gemini AI is temporarily busy across available models. Please try again in a few seconds.",
    )
