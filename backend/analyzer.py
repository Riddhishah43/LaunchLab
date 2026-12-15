import json
import logging
import re

import httpx

from config import settings
from fallback_analyzer import analyze_with_dataset, build_default_details

logger = logging.getLogger(__name__)

ANALYSIS_PROMPT = """\
You are an expert startup analyst mentoring young innovators. Analyze the following startup idea and return a JSON object with these fields:

- "score": integer 0-100 representing overall viability
- "verdict": one of "Promising", "Needs refinement", or "Underdeveloped"
- "market_size_estimate": string like "$12B TAM" with a realistic market size estimate
- "competition_level": one of "Low", "Medium", or "High"
- "strengths": array of 3 concise strengths
- "risks": array of 3 concise risks
- "suggestions": array of 3 actionable suggestions
- "score_breakdown": object with integers 0-100 for keys:
  "problem_clarity", "market_potential", "differentiation", "feasibility", "monetization"
- "target_persona": 1-2 sentence profile of the ideal first customer
- "suggested_mvp": 1-2 sentence recommendation for a low-budget first-week MVP
- "lean_canvas": object with concise string values for keys:
  "problem", "solution", "unique_value_proposition", "unfair_advantage",
  "customer_segments", "channels", "revenue_streams", "cost_structure", "key_metrics"
- "interview_questions": array of 5 specific customer-discovery questions for this idea
- "mvp_checklist": array of 4 concrete 14-day validation steps

Return ONLY valid JSON, no markdown fences, no extra text.

Startup Idea: {idea}
Industry: {industry}
Target Audience: {audience}
Country: {country}
"""


def _coerce_str_list(value: object, default: list[str] | None = None) -> list[str]:
    if isinstance(value, list):
        items = [str(item).strip() for item in value if str(item).strip()]
        if items:
            return items
    elif isinstance(value, str) and value.strip():
        return [value.strip()]
    return default or []


def _normalize_verdict(value: object, score: int) -> str:
    allowed = {"promising": "Promising", "needs refinement": "Needs refinement", "underdeveloped": "Underdeveloped"}
    if isinstance(value, str):
        matched = allowed.get(value.strip().lower())
        if matched:
            return matched
    if score >= 75:
        return "Promising"
    if score >= 50:
        return "Needs refinement"
    return "Underdeveloped"


def _normalize_competition(value: object) -> str:
    allowed = {"low": "Low", "medium": "Medium", "high": "High"}
    if isinstance(value, str):
        matched = allowed.get(value.strip().lower())
        if matched:
            return matched
    return "Medium"


def _clamp_score(value: object, fallback: int) -> int:
    try:
        return max(0, min(100, int(float(value))))  # type: ignore[arg-type]
    except (ValueError, TypeError):
        return fallback


def _merge_details(
    raw_analysis: dict,
    idea: str,
    industry: str,
    audience: str,
    country: str,
    score: int,
    competition_level: str,
) -> dict:
    defaults = build_default_details(
        idea=idea,
        industry=industry,
        target_audience=audience,
        country=country,
        score=score,
        competition_level=competition_level,
    )

    raw_breakdown = raw_analysis.get("score_breakdown")
    if isinstance(raw_breakdown, dict):
        for key, default_val in defaults["score_breakdown"].items():
            defaults["score_breakdown"][key] = _clamp_score(raw_breakdown.get(key), default_val)

    raw_canvas = raw_analysis.get("lean_canvas")
    if isinstance(raw_canvas, dict):
        for key, default_val in defaults["lean_canvas"].items():
            val = raw_canvas.get(key)
            if isinstance(val, str) and val.strip():
                defaults["lean_canvas"][key] = val.strip()

    for text_key in ("target_persona", "suggested_mvp"):
        val = raw_analysis.get(text_key)
        if isinstance(val, str) and val.strip():
            defaults[text_key] = val.strip()

    defaults["interview_questions"] = _coerce_str_list(
        raw_analysis.get("interview_questions"), defaults["interview_questions"]
    )
    defaults["mvp_checklist"] = _coerce_str_list(
        raw_analysis.get("mvp_checklist"), defaults["mvp_checklist"]
    )
    return defaults


async def analyze_startup_idea(
    idea: str,
    industry: str = "",
    target_audience: str = "",
    country: str = "",
) -> dict:
    """Analyze a startup idea with OpenRouter, falling back to local dataset benchmarking."""
    idea_text = idea.strip()
    industry_text = industry.strip()
    audience_text = target_audience.strip()
    country_text = country.strip()

    def _fallback(reason: str) -> dict:
        return analyze_with_dataset(
            idea=idea_text,
            industry=industry_text,
            target_audience=audience_text,
            country=country_text,
            reason=reason,
        )

    if not settings.OPENROUTER_API_KEY.strip():
        return _fallback("OpenRouter API key is not configured; using local dataset benchmark.")

    prompt = ANALYSIS_PROMPT.format(
        idea=idea_text,
        industry=industry_text or "Not specified",
        audience=audience_text or "Not specified",
        country=country_text or "Not specified",
    )

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            resp = await client.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": settings.OPENROUTER_MODEL,
                    "messages": [{"role": "user", "content": prompt}],
                    "max_tokens": 1800,
                    "temperature": 0.6,
                },
            )
    except httpx.HTTPError as exc:
        logger.warning("OpenRouter request failed: %s", exc)
        return _fallback("OpenRouter API unreachable; using local dataset benchmark.")

    try:
        data = resp.json()
    except ValueError:
        logger.warning("OpenRouter returned non-JSON (%s)", resp.status_code)
        return _fallback("OpenRouter API returned an invalid response; using local dataset benchmark.")

    if resp.status_code != 200:
        logger.warning("OpenRouter error %s: %s", resp.status_code, data)
        return _fallback("OpenRouter AI service is temporarily unavailable; using local dataset benchmark.")

    try:
        raw = data["choices"][0]["message"]["content"].strip()
    except (KeyError, IndexError, TypeError, AttributeError):
        logger.warning("Unexpected OpenRouter payload structure: %s", data)
        return _fallback("Unexpected OpenRouter response format; using local dataset benchmark.")

    raw = re.sub(r"^```(?:json)?\s*", "", raw)
    raw = re.sub(r"\s*```$", "", raw)

    try:
        analysis = json.loads(raw)
        if not isinstance(analysis, dict):
            raise ValueError("LLM response JSON is not an object")
        raw_score = int(float(analysis.get("score", 0)))
    except (json.JSONDecodeError, ValueError, TypeError):
        logger.warning("Failed to parse LLM JSON response: %s", raw)
        return _fallback("AI response could not be parsed; using local dataset benchmark.")

    score = max(0, min(100, raw_score))
    competition_level = _normalize_competition(analysis.get("competition_level"))

    return {
        "idea": idea_text,
        "industry": industry_text or "Not specified",
        "target_audience": audience_text or "Not specified",
        "country": country_text or "Not specified",
        "score": score,
        "verdict": _normalize_verdict(analysis.get("verdict"), score),
        "market_size_estimate": str(analysis.get("market_size_estimate") or "N/A").strip(),
        "competition_level": competition_level,
        "strengths": _coerce_str_list(analysis.get("strengths"), ["Clear initial concept"]),
        "risks": _coerce_str_list(analysis.get("risks"), ["Market validation still required"]),
        "suggestions": _coerce_str_list(analysis.get("suggestions"), ["Run customer discovery interviews"]),
        "analysis_mode": "openrouter",
        "details": _merge_details(
            analysis,
            idea=idea_text,
            industry=industry_text,
            audience=audience_text,
            country=country_text,
            score=score,
            competition_level=competition_level,
        ),
    }


def _fallback_mentor_reply(
    idea_title: str,
    industry: str,
    target_audience: str,
    risks: list[str],
    suggestions: list[str],
    user_message: str,
) -> str:
    msg = user_message.lower()
    aud = target_audience or "your target users"
    ind = industry or "your sector"

    if any(k in msg for k in ("user", "customer", "first 10", "acquisition", "marketing", "reach")):
        return (
            f"To land your first 10 users for {idea_title}, skip paid ads for now:\n"
            f"1. Find 20-30 {aud} directly in niche communities (LinkedIn, Reddit, WhatsApp/Discord groups, or campus clubs).\n"
            f"2. Ask for a 10-minute workflow interview before pitching.\n"
            f"3. Offer a free concierge pilot to 3-5 people in exchange for weekly feedback."
        )
    if any(k in msg for k in ("pric", "revenue", "money", "monetiz", "charge", "cost")):
        return (
            f"For pricing {idea_title} in {ind}, start simple:\n"
            f"- Anchor price to the time or money saved for {aud} (aim for 5-10x perceived ROI).\n"
            f"- Test a simple 2-tier model: a low-friction Starter plan and a Pro/Team tier.\n"
            f"- Ask 5 potential customers directly: 'At what price would this feel like a no-brainer vs. expensive?'"
        )
    if any(k in msg for k in ("mvp", "build", "budget", "no-code", "prototype", "launch")):
        return (
            f"You can validate {idea_title} with near-$0 budget in 7 days:\n"
            f"- Build a 1-page waitlist or Notion/Framer landing page explaining the core outcome.\n"
            f"- Run the backend manually behind the scenes (spreadsheet + WhatsApp/email) for your first 3 users.\n"
            f"- Only write full automation once users actively come back a second time."
        )
    if any(k in msg for k in ("risk", "weak", "problem", "competit", "differenti")):
        top_risk = risks[0] if risks else "unvalidated willingness to pay"
        top_tip = suggestions[0] if suggestions else "run 10 customer interviews this week"
        return (
            f"Right now, the biggest risk for {idea_title} is: {top_risk}.\n"
            f"To de-risk this fast, focus on one narrow niche within {aud} and {top_tip.lower()}."
        )

    top_tip = suggestions[0] if suggestions else "validate the core problem with 10 real users"
    return (
        f"Great question about {idea_title}. Based on your current evaluation in {ind}, "
        f"your highest-leverage next move is to {top_tip.lower()}. "
        f"Keep your scope focused on solving one painful workflow for {aud} before expanding features."
    )


async def generate_mentor_reply(
    idea_title: str,
    idea_text: str,
    industry: str,
    target_audience: str,
    score: int | None,
    verdict: str | None,
    risks: list[str],
    suggestions: list[str],
    history: list[dict[str, str]],
    user_message: str,
) -> str:
    """Generate a mentor response grounded in the idea's latest analysis."""
    if not settings.OPENROUTER_API_KEY.strip():
        return _fallback_mentor_reply(
            idea_title=idea_title,
            industry=industry,
            target_audience=target_audience,
            risks=risks,
            suggestions=suggestions,
            user_message=user_message,
        )

    system_prompt = (
        "You are a supportive, practical startup mentor advising a young innovator. "
        "Give concise, actionable, step-by-step advice grounded in their specific idea below.\n\n"
        f"Title: {idea_title}\n"
        f"Pitch: {idea_text}\n"
        f"Industry: {industry or 'Not specified'}\n"
        f"Target Audience: {target_audience or 'Not specified'}\n"
        f"Latest Score: {score if score is not None else 'N/A'}/100 ({verdict or 'N/A'})\n"
        f"Key Risks: {'; '.join(risks) if risks else 'None listed'}\n"
        f"Suggestions: {'; '.join(suggestions) if suggestions else 'None listed'}\n"
    )

    messages = [{"role": "system", "content": system_prompt}]
    for item in history[-8:]:
        messages.append({"role": item["role"], "content": item["content"]})
    messages.append({"role": "user", "content": user_message.strip()})

    try:
        async with httpx.AsyncClient(timeout=45.0) as client:
            resp = await client.post(
                "https://openrouter.ai/api/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {settings.OPENROUTER_API_KEY}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": settings.OPENROUTER_MODEL,
                    "messages": messages,
                    "max_tokens": 500,
                    "temperature": 0.7,
                },
            )
        if resp.status_code == 200:
            data = resp.json()
            reply = data["choices"][0]["message"]["content"].strip()
            if reply:
                return reply
    except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError, AttributeError) as exc:
        logger.warning("OpenRouter mentor chat failed, using fallback: %s", exc)

    return _fallback_mentor_reply(
        idea_title=idea_title,
        industry=industry,
        target_audience=target_audience,
        risks=risks,
        suggestions=suggestions,
        user_message=user_message,
    )
