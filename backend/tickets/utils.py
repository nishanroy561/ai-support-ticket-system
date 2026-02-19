import google.generativeai as genai
from django.conf import settings
import json
import logging

logger = logging.getLogger(__name__)

def classify_text(description):
    """
    Classifies the ticket description into category and priority using Gemini API.
    Returns a dictionary with suggested_category and suggested_priority, or None if failed.
    """
    if not settings.GEMINI_API_KEY:
        logger.error("GEMINI_API_KEY is not set.")
        return None

    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel('gemini-pro')

        prompt = f"""
        You are a support ticket classification system.
        Analyze the following ticket description and suggest a category and priority.
        
        Allowed Categories: 'billing', 'technical', 'account', 'general'
        Allowed Priorities: 'low', 'medium', 'high', 'critical'
        
        Description: "{description}"
        
        Respond ONLY with a valid JSON object in the following format:
        {{
            "suggested_category": "...",
            "suggested_priority": "..."
        }}
        """

        response = model.generate_content(prompt)
        
        try:
            # Clean up response text in case of markdown formatting
            text = response.text.strip()
            if text.startswith('```json'):
                text = text[7:]
            if text.endswith('```'):
                text = text[:-3]
            
            result = json.loads(text)
            
            # basic validation
            if 'suggested_category' in result and 'suggested_priority' in result:
                return result
            else:
                logger.error(f"Invalid JSON structure from LLM: {text}")
                return None
                
        except json.JSONDecodeError:
            logger.error(f"Failed to parse JSON from LLM: {response.text}")
            return None

    except Exception as e:
        logger.error(f"LLM Classification failed: {str(e)}")
        return None
