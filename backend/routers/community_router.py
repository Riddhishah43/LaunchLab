from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from auth import get_current_user, get_optional_user
from database import get_db
from models import Idea, IdeaFeedback, IdeaUpvote, User
from routers.ideas_router import serialize_version
from schemas import (
    FeedbackCreateRequest,
    FeedbackResponse,
    PublicIdeaDetailResponse,
    PublicIdeaSummaryResponse,
    UpvoteToggleResponse,
)

router = APIRouter(prefix="/community", tags=["community"])


def _get_public_idea(db: Session, idea_id: int) -> Idea:
    idea_obj = db.query(Idea).filter(Idea.id == idea_id, Idea.is_public.is_(True)).first()
    if not idea_obj or not idea_obj.versions:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Public idea not found.")
    return idea_obj


@router.get("/ideas", response_model=list[PublicIdeaSummaryResponse])
def list_public_ideas(
    industry: str = Query(default="", max_length=80),
    sort: str = Query(default="recent", pattern="^(recent|top)$"),
    viewer: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    query = db.query(Idea).filter(Idea.is_public.is_(True))
    if industry.strip():
        query = query.filter(Idea.industry.ilike(industry.strip()))
    ideas = query.order_by(Idea.updated_at.desc()).all()

    items: list[PublicIdeaSummaryResponse] = []
    for idea_obj in ideas:
        if not idea_obj.versions:
            continue
        latest = idea_obj.versions[0]
        viewer_upvoted = bool(viewer and any(u.user_id == viewer.id for u in idea_obj.upvotes))
        items.append(
            PublicIdeaSummaryResponse(
                id=idea_obj.id,
                title=idea_obj.title,
                idea_text=idea_obj.idea_text,
                industry=idea_obj.industry or "Not specified",
                target_audience=idea_obj.target_audience or "Not specified",
                country=idea_obj.country or "Not specified",
                author_name=idea_obj.owner.name,
                author_stage=idea_obj.owner.stage,
                latest_score=latest.score,
                latest_verdict=latest.verdict,
                upvotes_count=len(idea_obj.upvotes),
                feedback_count=len(idea_obj.feedback_items),
                viewer_has_upvoted=viewer_upvoted,
                created_at=idea_obj.created_at,
            )
        )

    if sort == "top":
        items.sort(key=lambda x: (x.upvotes_count, x.latest_score), reverse=True)
    return items


@router.get("/ideas/{idea_id}", response_model=PublicIdeaDetailResponse)
def get_public_idea_detail(
    idea_id: int,
    viewer: User | None = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    idea_obj = _get_public_idea(db, idea_id)
    latest = idea_obj.versions[0]
    viewer_upvoted = bool(viewer and any(u.user_id == viewer.id for u in idea_obj.upvotes))

    return PublicIdeaDetailResponse(
        id=idea_obj.id,
        title=idea_obj.title,
        idea_text=idea_obj.idea_text,
        industry=idea_obj.industry or "Not specified",
        target_audience=idea_obj.target_audience or "Not specified",
        country=idea_obj.country or "Not specified",
        author_name=idea_obj.owner.name,
        author_stage=idea_obj.owner.stage,
        latest_score=latest.score,
        latest_verdict=latest.verdict,
        upvotes_count=len(idea_obj.upvotes),
        feedback_count=len(idea_obj.feedback_items),
        viewer_has_upvoted=viewer_upvoted,
        created_at=idea_obj.created_at,
        latest_analysis=serialize_version(latest),
        feedback=[
            FeedbackResponse(
                id=fb.id,
                author_name=fb.author_name,
                category=fb.category,
                comment=fb.comment,
                created_at=fb.created_at,
            )
            for fb in idea_obj.feedback_items
        ],
    )


@router.post("/ideas/{idea_id}/upvote", response_model=UpvoteToggleResponse)
def toggle_upvote(
    idea_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    idea_obj = _get_public_idea(db, idea_id)
    existing = (
        db.query(IdeaUpvote)
        .filter(IdeaUpvote.idea_id == idea_obj.id, IdeaUpvote.user_id == current_user.id)
        .first()
    )

    if existing:
        db.delete(existing)
        viewer_upvoted = False
    else:
        db.add(IdeaUpvote(idea_id=idea_obj.id, user_id=current_user.id))
        viewer_upvoted = True

    db.commit()
    count = db.query(IdeaUpvote).filter(IdeaUpvote.idea_id == idea_obj.id).count()
    return UpvoteToggleResponse(
        idea_id=idea_obj.id,
        upvotes_count=count,
        viewer_has_upvoted=viewer_upvoted,
    )


@router.post(
    "/ideas/{idea_id}/feedback",
    response_model=FeedbackResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_feedback(
    idea_id: int,
    payload: FeedbackCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    idea_obj = _get_public_idea(db, idea_id)
    comment_text = payload.comment.strip()
    if len(comment_text) < 3:
        raise HTTPException(status_code=400, detail="Feedback comment is too short.")

    allowed_categories = {"Strength", "Risk", "Suggestion", "General"}
    category = payload.category.strip().title()
    if category not in allowed_categories:
        category = "General"

    fb = IdeaFeedback(
        idea_id=idea_obj.id,
        author_id=current_user.id,
        author_name=current_user.name,
        category=category,
        comment=comment_text,
    )
    db.add(fb)
    db.commit()
    db.refresh(fb)

    return FeedbackResponse(
        id=fb.id,
        author_name=fb.author_name,
        category=fb.category,
        comment=fb.comment,
        created_at=fb.created_at,
    )
