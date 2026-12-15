import csv
import re
import statistics
from pathlib import Path

DATASET_PATH = Path(__file__).resolve().parent / "dataset.csv"

INDUSTRY_CATEGORY_MAP: dict[str, list[str]] = {
    "agritech": ["cleantech", "manufacturing"],
    "ai / ml": ["analytics", "software"],
    "biotech": ["biotech", "medical"],
    "climatetech": ["cleantech"],
    "e-commerce": ["ecommerce", "fashion"],
    "edtech": ["education", "software"],
    "fintech": ["finance"],
    "healthtech": ["medical", "health", "biotech"],
    "hrtech": ["enterprise", "software"],
    "insurtech": ["finance", "enterprise"],
    "legaltech": ["enterprise", "consulting"],
    "logistics": ["transportation", "enterprise"],
    "martech": ["advertising", "analytics"],
    "proptech": ["real_estate", "web"],
    "saas": ["software", "enterprise", "web"],
    "social impact": ["social", "education"],
    "sportstech": ["sports", "games_video"],
}

INDUSTRY_TAM_MAP: dict[str, str] = {
    "agritech": "$24B TAM",
    "ai / ml": "$140B TAM",
    "biotech": "$85B TAM",
    "climatetech": "$65B TAM",
    "e-commerce": "$120B TAM",
    "edtech": "$45B TAM",
    "fintech": "$110B TAM",
    "healthtech": "$95B TAM",
    "hrtech": "$35B TAM",
    "insurtech": "$40B TAM",
    "legaltech": "$28B TAM",
    "logistics": "$75B TAM",
    "martech": "$55B TAM",
    "proptech": "$32B TAM",
    "saas": "$130B TAM",
    "social impact": "$18B TAM",
    "sportstech": "$22B TAM",
}


def _load_dataset() -> list[dict[str, str]]:
    if not DATASET_PATH.exists():
        return []
    with DATASET_PATH.open(newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


_DATASET_ROWS = _load_dataset()


def _infer_categories(idea: str, industry: str) -> list[str]:
    key = industry.strip().lower()
    if key in INDUSTRY_CATEGORY_MAP:
        return INDUSTRY_CATEGORY_MAP[key]

    text = f"{idea} {industry}".lower()
    keyword_map = [
        (("ai", "ml", "analytics", "data", "predict"), "analytics"),
        (("saas", "b2b", "workflow", "crm", "erp"), "enterprise"),
        (("app", "mobile", "ios", "android"), "mobile"),
        (("shop", "marketplace", "store", "retail", "commerce"), "ecommerce"),
        (("health", "medical", "clinic", "patient", "doctor"), "medical"),
        (("fintech", "payment", "bank", "loan", "finance"), "finance"),
        (("learn", "student", "course", "school", "tutor"), "education"),
        (("climate", "energy", "solar", "green", "carbon"), "cleantech"),
        (("ad", "marketing", "seo", "brand"), "advertising"),
        (("security", "cyber", "auth", "fraud"), "security"),
    ]
    matched = [
        cat
        for terms, cat in keyword_map
        if any(re.search(rf"\b{re.escape(t)}\w*", text) for t in terms)
    ]
    return matched or ["software", "web"]


def _format_usd(amount: float) -> str:
    if amount >= 1_000_000:
        return f"${amount / 1_000_000:.1f}M"
    if amount >= 1_000:
        return f"${amount / 1_000:.0f}K"
    return f"${amount:.0f}"


def _dataset_stats(categories: list[str]) -> tuple[int, float, float, list[dict[str, str]]]:
    matched = [r for r in _DATASET_ROWS if r.get("category_code") in categories]
    pool = matched if len(matched) >= 5 else _DATASET_ROWS
    if not pool:
        return 0, 0.6, 8_000_000.0, []

    acquired = sum(1 for r in pool if r.get("status") == "acquired")
    acq_rate = acquired / len(pool)

    fundings = []
    comparable: list[dict[str, str]] = []
    for r in pool:
        try:
            val = float(r.get("funding_total_usd") or 0)
            if val > 0:
                fundings.append(val)
                if len(comparable) < 3 and r.get("name"):
                    comparable.append(
                        {
                            "name": r["name"],
                            "category": r.get("category_code") or "tech",
                            "funding": _format_usd(val),
                            "status": r.get("status") or "unknown",
                        }
                    )
        except ValueError:
            continue
    median_funding = statistics.median(fundings) if fundings else 8_000_000.0
    return len(matched), acq_rate, median_funding, comparable


def build_default_details(
    idea: str,
    industry: str,
    target_audience: str,
    country: str,
    score: int,
    competition_level: str,
    comparable_startups: list[dict[str, str]] | None = None,
) -> dict:
    """Build structured Phase 2 deep analysis details for fallback or partial AI responses."""
    ind_label = industry.strip() or "Tech"
    aud_label = target_audience.strip() or "early adopters"
    country_label = country.strip() or "your target market"
    words = [w for w in idea.strip().split() if w]
    text_lower = idea.lower()

    has_monetization = any(
        w in text_lower for w in ("subscription", "saas", "fee", "commission", "pricing", "paid", "b2b")
    )
    has_moat = any(
        w in text_lower for w in ("proprietary", "network", "data", "iot", "api", "integration", "workflow")
    )

    problem_clarity = max(25, min(95, score - 4 + (8 if len(words) >= 12 else -8)))
    market_potential = max(30, min(95, 62 + (12 if competition_level != "Low" else 0)))
    differentiation = max(25, min(92, score - (6 if competition_level == "High" else 0) + (8 if has_moat else -4)))
    feasibility = max(30, min(95, 72 - (10 if "hardware" in text_lower or "iot" in text_lower else 0)))
    monetization = max(25, min(94, (score + 6) if has_monetization else (score - 10)))

    return {
        "score_breakdown": {
            "problem_clarity": problem_clarity,
            "market_potential": market_potential,
            "differentiation": differentiation,
            "feasibility": feasibility,
            "monetization": monetization,
        },
        "target_persona": (
            f"{aud_label.capitalize()} in {country_label} currently relying on manual spreadsheets, "
            f"fragmented tools, or costly agencies in the {ind_label} space."
        ),
        "suggested_mvp": (
            f"Launch a clickable prototype or single-workflow concierge MVP for 10 {aud_label} in "
            f"{country_label} before building full automation."
        ),
        "lean_canvas": {
            "problem": f"{aud_label.capitalize()} face recurring time and cost friction in {ind_label}.",
            "solution": f"Focused digital product delivering: {idea[:140]}{'...' if len(idea) > 140 else ''}",
            "unique_value_proposition": f"Faster, simpler {ind_label} workflow built specifically for {aud_label}.",
            "unfair_advantage": "Speed of execution, niche community access, and deep customer feedback loops.",
            "customer_segments": f"{aud_label.capitalize()} in {country_label}",
            "channels": "Direct outreach, niche online communities, campus/founder networks, and content.",
            "revenue_streams": "Monthly SaaS subscription, usage-based pricing, or pilot-to-paid contracts.",
            "cost_structure": "Cloud hosting, AI/API usage, founder time, and targeted customer acquisition.",
            "key_metrics": "Weekly active users, interview-to-pilot conversion, retention, and CAC payback.",
        },
        "interview_questions": [
            f"Walk me through the last time you dealt with this problem as {aud_label} — what was the hardest part?",
            "What tools, spreadsheets, or workarounds are you using right now to solve it?",
            "How much time or money does this issue currently cost you each month?",
            "If this solution disappeared tomorrow, what would you miss most vs. barely notice?",
            "Would you test an early beta next week or pre-commit to a small pilot if it solves this workflow?",
        ],
        "mvp_checklist": [
            "Day 1-3: Interview 10 target users without pitching your solution yet.",
            "Day 4-6: Build a 1-page landing page with a clear value prop and waitlist/pilot CTA.",
            "Day 7-10: Deliver the core outcome manually (concierge MVP) for 3 early users.",
            "Day 11-14: Measure repeat usage and ask one early user to pay or sign a pilot LOI.",
        ],
        "comparable_startups": comparable_startups or [],
    }


def analyze_with_dataset(
    idea: str,
    industry: str = "",
    target_audience: str = "",
    country: str = "",
    reason: str = "",
) -> dict:
    """Compute a deterministic startup validation report grounded in dataset.csv."""
    categories = _infer_categories(idea, industry)
    matched_count, acq_rate, median_funding, comparable = _dataset_stats(categories)

    words = [w for w in idea.strip().split() if w]
    text_lower = idea.lower()

    # Combine historical category viability with idea detail and context completeness
    base_score = 32 + int(acq_rate * 24)
    detail_bonus = min(18, len(words) // 2)
    short_penalty = -12 if len(words) < 6 else 0
    context_bonus = (
        (5 if industry.strip() else 0)
        + (5 if target_audience.strip() else 0)
        + (4 if country.strip() else 0)
    )
    signal_terms = ("problem", "automat", "save", "reduce", "subscription", "b2b", "platform", "ai", "api")
    signal_bonus = min(8, sum(2 for term in signal_terms if term in text_lower))

    score = max(20, min(92, base_score + detail_bonus + short_penalty + context_bonus + signal_bonus))

    if score >= 75:
        verdict = "Promising"
    elif score >= 50:
        verdict = "Needs refinement"
    else:
        verdict = "Underdeveloped"

    if matched_count >= 50:
        competition_level = "High"
    elif matched_count >= 15:
        competition_level = "Medium"
    else:
        competition_level = "Low"

    ind_label = industry.strip() or "General Tech"
    aud_label = target_audience.strip() or "early adopters"
    country_label = country.strip() or "your target market"
    market_size = INDUSTRY_TAM_MAP.get(industry.strip().lower(), "$30B TAM")

    pct = round(acq_rate * 100)
    sample_count = matched_count if matched_count >= 5 else len(_DATASET_ROWS)
    pool_label = "comparable startups" if matched_count >= 5 else "tech startups across the dataset"

    strengths = [
        f"Benchmark viability: {pct}% acquisition rate across {sample_count} {pool_label}",
        f"Clear wedge targeting {aud_label} in {country_label}",
        (
            "Strong value-proposition detail and problem framing"
            if len(words) >= 10
            else f"Accessible entry point within the {ind_label} space"
        ),
    ]

    risks = [
        f"{competition_level} competitive density in {ind_label} requires clear differentiation",
        f"Comparable startups raised a median of {_format_usd(median_funding)} to reach scale",
        (
            "Broad idea description needs sharper monetization and distribution details"
            if len(words) < 12
            else f"Customer acquisition cost and retention among {aud_label} must be validated early"
        ),
    ]

    suggestions = [
        f"Interview 15-20 {aud_label} in {country_label} to validate willingness to pay",
        "Launch a focused MVP or landing-page smoke test before building full automation",
        "Define your primary acquisition channel and unit economics (CAC vs. LTV) upfront",
    ]

    details = build_default_details(
        idea=idea,
        industry=industry,
        target_audience=target_audience,
        country=country,
        score=score,
        competition_level=competition_level,
        comparable_startups=comparable,
    )

    return {
        "idea": idea,
        "industry": industry or "Not specified",
        "target_audience": target_audience or "Not specified",
        "country": country or "Not specified",
        "score": score,
        "verdict": verdict,
        "market_size_estimate": market_size,
        "competition_level": competition_level,
        "strengths": strengths,
        "risks": risks,
        "suggestions": suggestions,
        "analysis_mode": "local_dataset",
        "note": reason or "Analyzed using local startup dataset benchmark.",
        "details": details,
    }
