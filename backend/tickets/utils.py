from google import genai
from django.conf import settings
import json
import logging

logger = logging.getLogger(__name__)

def classify_text(description):
    """
    Classify ticket description using Gemini API.
    Returns dict with suggested_category and suggested_priority, or None on failure.
    """
    if not settings.GEMINI_API_KEY:
        logger.error("GEMINI_API_KEY is not configured.")
        return None

    try:
        client = genai.Client(api_key=settings.GEMINI_API_KEY)

        prompt = f"""You are a support ticket classification system.
Analyze the following ticket description and suggest the most appropriate category and priority.

Allowed categories: billing, technical, account, general
Allowed priorities: low, medium, high, critical

Ticket description: "{description}"

Reply ONLY with a valid JSON object, no markdown, no explanation:
{{"suggested_category": "...", "suggested_priority": "..."}}"""

        response = client.models.generate_content(
            model='gemini-2.0-flash',
            contents=prompt,
        )

        text = response.text.strip()
        # Strip markdown fences if present
        if text.startswith('```'):
            text = text.split('\n', 1)[-1]
            text = text.rsplit('```', 1)[0].strip()

        result = json.loads(text)

        valid_categories = {'billing', 'technical', 'account', 'general'}
        valid_priorities = {'low', 'medium', 'high', 'critical'}

        suggested_category = result.get('suggested_category', '').lower()
        suggested_priority = result.get('suggested_priority', '').lower()

        if suggested_category in valid_categories and suggested_priority in valid_priorities:
            return {'suggested_category': suggested_category, 'suggested_priority': suggested_priority}
        else:
            logger.error(f"LLM returned unexpected values: {result}")
            return None

    except json.JSONDecodeError as e:
        logger.error(f"Failed to parse LLM JSON response: {e}")
        return None
    except Exception as e:
        logger.error(f"LLM Classification failed: {e}")
        return None
