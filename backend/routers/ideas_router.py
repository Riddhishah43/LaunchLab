import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from analyzer import analyze_startup_idea, generate_mentor_reply
from auth import get_current_user
from database import get_db
from models import AnalysisVersion, Idea, MentorMessage, User
from schemas import (
    AnalysisVersionResponse,
    IdeaCreateRequest,
    IdeaDetailResponse,
    IdeaReanalyzeRequest,
    IdeaSummaryResponse,
    IdeaVisibilityRequest,
    MentorChatRequest,
    MentorMessageResponse,
)

router = APIRouter(prefix="/ideas", tags=["ideas"])


def _derive_title(title: str, idea_text: str) -> str:
    cleaned = title.strip()
    if cleaned:
        return cleaned[:160]
    words = idea_text.strip().split()
    snippet = " ".join(words[:7])
    return (snippet + "...") if len(words) > 7 else (snippet or "Untitled Idea")


def _safe_json_loads(raw: str, fallback):
    try:
        return json.loads(raw)
    except (ValueError, TypeError):
        return fallback


def serialize_version(v: AnalysisVersion) -> AnalysisVersionResponse:
    return AnalysisVersionResponse(
        id=v.id,
        version_number=v.version_number,
        idea=v.idea_text,
        industry=v.industry or "Not specified",
        target_audience=v.target_audience or "Not specified",
        country=v.country or "Not specified",
        score=v.score,
        verdict=v.verdict,
        market_size_estimate=v.market_size_estimate,
        competition_level=v.competition_level,
        strengths=_safe_json_loads(v.strengths_json, []),
        risks=_safe_json_loads(v.risks_json, []),
        suggestions=_safe_json_loads(v.suggestions_json, []),
        analysis_mode=v.analysis_mode,
        note=v.note,
        details=_safe_json_loads(v.details_json, {}),
        created_at=v.created_at,
    )


def _create_version(db: Session, idea_obj: Idea, version_number: int, result: dict) -> AnalysisVersion:
    version = AnalysisVersion(
        idea_id=idea_obj.id,
        version_number=version_number,
        idea_text=result["idea"],
        industry=result["industry"],
        target_audience=result["target_audience"],
        country=result["country"],
        score=result["score"],
        verdict=result["verdict"],
        market_size_estimate=result["market_size_estimate"],
        competition_level=result["competition_level"],
        strengths_json=json.dumps(result.get("strengths", [])),
        risks_json=json.dumps(result.get("risks", [])),
        suggestions_json=json.dumps(result.get("suggestions", [])),
        details_json=json.dumps(result.get("details", {})),
        analysis_mode=result.get("analysis_mode", "openrouter"),
        note=result.get("note"),
    )
    db.add(version)
    return version


def _get_owned_idea(db: Session, idea_id: int, user_id: int) -> Idea:
    idea_obj = db.query(Idea).filter(Idea.id == idea_id, Idea.user_id == user_id).first()
    if not idea_obj:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Idea not found.")
    return idea_obj


@router.get("", response_model=list[IdeaSummaryResponse])
def list_my_ideas(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    ideas = (
        db.query(Idea)
        .filter(Idea.user_id == current_user.id)
        .order_by(Idea.updated_at.desc())
        .all()
    )
    summaries: list[IdeaSummaryResponse] = []
    for item in ideas:
        latest = item.versions[0] if item.versions else None
        summaries.append(
            IdeaSummaryResponse(
                id=item.id,
                title=item.title,
                idea_text=item.idea_text,
                industry=item.industry or "Not specified",
                target_audience=item.target_audience or "Not specified",
                country=item.country or "Not specified",
                is_public=item.is_public,
                latest_score=latest.score if latest else None,
                latest_verdict=latest.verdict if latest else None,
                version_count=len(item.versions),
                upvotes_count=len(item.upvotes),
                created_at=item.created_at,
                updated_at=item.updated_at,
            )
        )
    return summaries


@router.post("", response_model=IdeaDetailResponse, status_code=status.HTTP_201_CREATED)
async def create_and_analyze_idea(
    payload: IdeaCreateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    idea_text = payload.idea.strip()
    if not idea_text:
        raise HTTPException(status_code=400, detail="Startup idea cannot be empty.")

    result = await analyze_startup_idea(
        idea=idea_text,
        industry=payload.industry,
        target_audience=payload.target_audience,
        country=payload.country,
    )

    idea_obj = Idea(
        user_id=current_user.id,
        title=_derive_title(payload.title, idea_text),
        idea_text=idea_text,
        industry=payload.industry.strip(),
        target_audience=payload.target_audience.strip(),
        country=payload.country.strip(),
        is_public=payload.is_public,
    )
    db.add(idea_obj)
    db.flush()

    _create_version(db, idea_obj, version_number=1, result=result)
    db.commit()
    db.refresh(idea_obj)

    return IdeaDetailResponse(
        id=idea_obj.id,
        title=idea_obj.title,
        idea_text=idea_obj.idea_text,
        industry=idea_obj.industry or "Not specified",
        target_audience=idea_obj.target_audience or "Not specified",
        country=idea_obj.country or "Not specified",
        is_public=idea_obj.is_public,
        upvotes_count=len(idea_obj.upvotes),
        created_at=idea_obj.created_at,
        updated_at=idea_obj.updated_at,
        versions=[serialize_version(v) for v in idea_obj.versions],
    )


@router.get("/{idea_id}", response_model=IdeaDetailResponse)
def get_idea_detail(
    idea_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    idea_obj = _get_owned_idea(db, idea_id, current_user.id)
    return IdeaDetailResponse(
        id=idea_obj.id,
        title=idea_obj.title,
        idea_text=idea_obj.idea_text,
        industry=idea_obj.industry or "Not specified",
        target_audience=idea_obj.target_audience or "Not specified",
        country=idea_obj.country or "Not specified",
        is_public=idea_obj.is_public,
        upvotes_count=len(idea_obj.upvotes),
        created_at=idea_obj.created_at,
        updated_at=idea_obj.updated_at,
        versions=[serialize_version(v) for v in idea_obj.versions],
    )


@router.post("/{idea_id}/reanalyze", response_model=IdeaDetailResponse)
async def reanalyze_idea(
    idea_id: int,
    payload: IdeaReanalyzeRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    idea_obj = _get_owned_idea(db, idea_id, current_user.id)
    idea_text = payload.idea.strip()
    if not idea_text:
        raise HTTPException(status_code=400, detail="Startup idea cannot be empty.")

    result = await analyze_startup_idea(
        idea=idea_text,
        industry=payload.industry,
        target_audience=payload.target_audience,
        country=payload.country,
    )

    if payload.title.strip():
        idea_obj.title = payload.title.strip()[:160]
    idea_obj.idea_text = idea_text
    idea_obj.industry = payload.industry.strip()
    idea_obj.target_audience = payload.target_audience.strip()
    idea_obj.country = payload.country.strip()
    if payload.is_public is not None:
        idea_obj.is_public = payload.is_public

    next_version = (idea_obj.versions[0].version_number + 1) if idea_obj.versions else 1
    _create_version(db, idea_obj, version_number=next_version, result=result)
    db.commit()
    db.refresh(idea_obj)

    return IdeaDetailResponse(
        id=idea_obj.id,
        title=idea_obj.title,
        idea_text=idea_obj.idea_text,
        industry=idea_obj.industry or "Not specified",
        target_audience=idea_obj.target_audience or "Not specified",
        country=idea_obj.country or "Not specified",
        is_public=idea_obj.is_public,
        upvotes_count=len(idea_obj.upvotes),
        created_at=idea_obj.created_at,
        updated_at=idea_obj.updated_at,
        versions=[serialize_version(v) for v in idea_obj.versions],
    )


@router.patch("/{idea_id}/visibility", response_model=IdeaSummaryResponse)
def update_idea_visibility(
    idea_id: int,
    payload: IdeaVisibilityRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    idea_obj = _get_owned_idea(db, idea_id, current_user.id)
    idea_obj.is_public = payload.is_public
    db.commit()
    db.refresh(idea_obj)
    latest = idea_obj.versions[0] if idea_obj.versions else None
    return IdeaSummaryResponse(
        id=idea_obj.id,
        title=idea_obj.title,
        idea_text=idea_obj.idea_text,
        industry=idea_obj.industry or "Not specified",
        target_audience=idea_obj.target_audience or "Not specified",
        country=idea_obj.country or "Not specified",
        is_public=idea_obj.is_public,
        latest_score=latest.score if latest else None,
        latest_verdict=latest.verdict if latest else None,
        version_count=len(idea_obj.versions),
        upvotes_count=len(idea_obj.upvotes),
        created_at=idea_obj.created_at,
        updated_at=idea_obj.updated_at,
    )


@router.delete("/{idea_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_idea(
    idea_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    idea_obj = _get_owned_idea(db, idea_id, current_user.id)
    db.delete(idea_obj)
    db.commit()


@router.get("/{idea_id}/chat", response_model=list[MentorMessageResponse])
def get_mentor_chat(
    idea_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    idea_obj = _get_owned_idea(db, idea_id, current_user.id)
    return [
        MentorMessageResponse(
            id=msg.id,
            role=msg.role,
            content=msg.content,
            created_at=msg.created_at,
        )
        for msg in idea_obj.mentor_messages
    ]


@router.post("/{idea_id}/chat", response_model=list[MentorMessageResponse])
async def post_mentor_chat(
    idea_id: int,
    payload: MentorChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    idea_obj = _get_owned_idea(db, idea_id, current_user.id)
    user_text = payload.message.strip()
    if not user_text:
        raise HTTPException(status_code=400, detail="Message cannot be empty.")

    latest = idea_obj.versions[0] if idea_obj.versions else None
    history = [{"role": m.role, "content": m.content} for m in idea_obj.mentor_messages]

    reply = await generate_mentor_reply(
        idea_title=idea_obj.title,
        idea_text=idea_obj.idea_text,
        industry=idea_obj.industry,
        target_audience=idea_obj.target_audience,
        score=latest.score if latest else None,
        verdict=latest.verdict if latest else None,
        risks=_safe_json_loads(latest.risks_json, []) if latest else [],
        suggestions=_safe_json_loads(latest.suggestions_json, []) if latest else [],
        history=history,
        user_message=user_text,
    )

    user_msg = MentorMessage(
        idea_id=idea_obj.id,
        user_id=current_user.id,
        role="user",
        content=user_text,
    )
    assistant_msg = MentorMessage(
        idea_id=idea_obj.id,
        user_id=current_user.id,
        role="assistant",
        content=reply,
    )
    db.add(user_msg)
    db.add(assistant_msg)
    db.commit()
    db.refresh(idea_obj)

    return [
        MentorMessageResponse(
            id=msg.id,
            role=msg.role,
            content=msg.content,
            created_at=msg.created_at,
        )
        for msg in idea_obj.mentor_messages
    ]
