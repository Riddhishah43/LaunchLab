"""Idempotent demo seeder for LaunchLab local development."""

import json

from auth import hash_password
from database import SessionLocal, init_db
from fallback_analyzer import analyze_with_dataset
from models import AnalysisVersion, Idea, IdeaFeedback, IdeaUpvote, MentorMessage, User

DEMO_USERS = [
    {
        "name": "Ananya Verma",
        "email": "ananya@launchlab.demo",
        "password": "demo-password-123",
        "stage": "College Student",
    },
    {
        "name": "Rohan Mehta",
        "email": "rohan@launchlab.demo",
        "password": "demo-password-123",
        "stage": "First-Time Founder",
    },
    {
        "name": "Maya Lin",
        "email": "maya@launchlab.demo",
        "password": "demo-password-123",
        "stage": "Hackathon Builder",
    },
]

DEMO_IDEAS = [
    {
        "owner_email": "ananya@launchlab.demo",
        "title": "InvoicePilot for Freelancers",
        "idea": (
            "B2B SaaS copilot for independent designers and developers that turns contract PDFs "
            "into milestone invoices, tracks GST/tax deductions, and automates polite payment reminders."
        ),
        "industry": "FinTech",
        "target_audience": "Freelancers & boutique studios",
        "country": "India",
        "feedback": [
            ("rohan@launchlab.demo", "Strength", "WhatsApp/email payment reminders solve a huge awkwardness for solo freelancers."),
            ("maya@launchlab.demo", "Suggestion", "Start by integrating with UPI payment links before building full accounting."),
        ],
        "upvoters": ["rohan@launchlab.demo", "maya@launchlab.demo"],
    },
    {
        "owner_email": "rohan@launchlab.demo",
        "title": "SkillSprint Micro-Internships",
        "idea": (
            "Two-week paid project marketplace matching engineering students with seed-stage startups "
            "to build real portfolio deliverables instead of submitting static resumes."
        ),
        "industry": "EdTech",
        "target_audience": "University students & early startups",
        "country": "India",
        "feedback": [
            ("ananya@launchlab.demo", "Strength", "Verified project deliverables are way stronger signals than GPAs."),
            ("maya@launchlab.demo", "Risk", "Startups may need lightweight templates so scoping a 2-week task doesn't take too long."),
        ],
        "upvoters": ["ananya@launchlab.demo", "maya@launchlab.demo"],
    },
    {
        "owner_email": "maya@launchlab.demo",
        "title": "GreenLedger Scope-3 Tracker",
        "idea": (
            "Automated carbon emissions and supplier ESG reporting platform that pulls utility bills "
            "and ERP invoices via API so small manufacturers win enterprise export contracts."
        ),
        "industry": "ClimateTech",
        "target_audience": "Mid-market export manufacturers",
        "country": "UK",
        "feedback": [
            ("ananya@launchlab.demo", "Suggestion", "Partner with one export compliance consultant for your first 5 pilots."),
        ],
        "upvoters": ["ananya@launchlab.demo"],
    },
    {
        "owner_email": "ananya@launchlab.demo",
        "title": "CalmQueue Clinic Check-In",
        "idea": (
            "Lightweight QR-code queue and pre-visit symptom intake assistant for independent neighborhood "
            "clinics to cut waiting-room delays by 40% with zero new hardware."
        ),
        "industry": "HealthTech",
        "target_audience": "Independent clinics & patients",
        "country": "USA",
        "feedback": [
            ("rohan@launchlab.demo", "Strength", "Zero hardware requirement makes clinic onboarding super low-friction."),
        ],
        "upvoters": ["rohan@launchlab.demo"],
    },
]


def run_seed() -> None:
    init_db()
    db = SessionLocal()
    try:
        users_by_email: dict[str, User] = {}
        for u_data in DEMO_USERS:
            user = db.query(User).filter(User.email == u_data["email"]).first()
            if not user:
                user = User(
                    name=u_data["name"],
                    email=u_data["email"],
                    hashed_password=hash_password(u_data["password"]),
                    stage=u_data["stage"],
                )
                db.add(user)
                db.flush()
            users_by_email[user.email] = user

        created_ideas = 0
        for item in DEMO_IDEAS:
            owner = users_by_email[item["owner_email"]]
            existing = (
                db.query(Idea)
                .filter(Idea.user_id == owner.id, Idea.title == item["title"])
                .first()
            )
            if existing:
                continue

            analysis = analyze_with_dataset(
                idea=item["idea"],
                industry=item["industry"],
                target_audience=item["target_audience"],
                country=item["country"],
                reason="Benchmarked against 923 startups in the LaunchLab dataset.",
            )

            idea_obj = Idea(
                user_id=owner.id,
                title=item["title"],
                idea_text=item["idea"],
                industry=item["industry"],
                target_audience=item["target_audience"],
                country=item["country"],
                is_public=True,
            )
            db.add(idea_obj)
            db.flush()

            db.add(
                AnalysisVersion(
                    idea_id=idea_obj.id,
                    version_number=1,
                    idea_text=analysis["idea"],
                    industry=analysis["industry"],
                    target_audience=analysis["target_audience"],
                    country=analysis["country"],
                    score=analysis["score"],
                    verdict=analysis["verdict"],
                    market_size_estimate=analysis["market_size_estimate"],
                    competition_level=analysis["competition_level"],
                    strengths_json=json.dumps(analysis["strengths"]),
                    risks_json=json.dumps(analysis["risks"]),
                    suggestions_json=json.dumps(analysis["suggestions"]),
                    details_json=json.dumps(analysis.get("details", {})),
                    analysis_mode=analysis["analysis_mode"],
                    note=analysis.get("note"),
                )
            )

            db.add(
                MentorMessage(
                    idea_id=idea_obj.id,
                    user_id=owner.id,
                    role="user",
                    content="How should I find my first 5 beta users?",
                )
            )
            db.add(
                MentorMessage(
                    idea_id=idea_obj.id,
                    user_id=owner.id,
                    role="assistant",
                    content=(
                        f"Reach out directly to 20 {item['target_audience']} and offer a free "
                        f"concierge pilot for 14 days to validate willingness to pay."
                    ),
                )
            )

            for author_email, category, comment in item["feedback"]:
                author = users_by_email[author_email]
                db.add(
                    IdeaFeedback(
                        idea_id=idea_obj.id,
                        author_id=author.id,
                        author_name=author.name,
                        category=category,
                        comment=comment,
                    )
                )

            for upvoter_email in item["upvoters"]:
                upvoter = users_by_email[upvoter_email]
                db.add(IdeaUpvote(idea_id=idea_obj.id, user_id=upvoter.id))

            created_ideas += 1

        db.commit()
        total_public = db.query(Idea).filter(Idea.is_public.is_(True)).count()
        print(f"Seed complete: created {created_ideas} new demo ideas ({total_public} public ideas total).")
    finally:
        db.close()


if __name__ == "__main__":
    run_seed()
