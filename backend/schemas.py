from datetime import datetime
from typing import Any

from pydantic import BaseModel, EmailStr, Field


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    stage: str = Field(default="Young Innovator", max_length=60)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    stage: str
    created_at: datetime

    model_config = {"from_attributes": True}


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class AnalyzeRequest(BaseModel):
    idea: str = Field(..., min_length=1, max_length=3000)
    industry: str = Field(default="", max_length=80)
    target_audience: str = Field(default="", max_length=200)
    country: str = Field(default="", max_length=100)
    title: str = Field(default="", max_length=160)


class IdeaCreateRequest(AnalyzeRequest):
    is_public: bool = False


class IdeaReanalyzeRequest(AnalyzeRequest):
    is_public: bool | None = None


class IdeaVisibilityRequest(BaseModel):
    is_public: bool


class AnalysisVersionResponse(BaseModel):
    id: int
    version_number: int
    idea: str
    industry: str
    target_audience: str
    country: str
    score: int
    verdict: str
    market_size_estimate: str
    competition_level: str
    strengths: list[str]
    risks: list[str]
    suggestions: list[str]
    analysis_mode: str
    note: str | None = None
    details: dict[str, Any] = Field(default_factory=dict)
    created_at: datetime


class IdeaSummaryResponse(BaseModel):
    id: int
    title: str
    idea_text: str
    industry: str
    target_audience: str
    country: str
    is_public: bool
    latest_score: int | None = None
    latest_verdict: str | None = None
    version_count: int = 0
    upvotes_count: int = 0
    created_at: datetime
    updated_at: datetime


class IdeaDetailResponse(BaseModel):
    id: int
    title: str
    idea_text: str
    industry: str
    target_audience: str
    country: str
    is_public: bool
    upvotes_count: int = 0
    created_at: datetime
    updated_at: datetime
    versions: list[AnalysisVersionResponse]


class MentorChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1500)


class MentorMessageResponse(BaseModel):
    id: int
    role: str
    content: str
    created_at: datetime


class FeedbackCreateRequest(BaseModel):
    category: str = Field(default="General", max_length=40)
    comment: str = Field(..., min_length=3, max_length=1000)


class FeedbackResponse(BaseModel):
    id: int
    author_name: str
    category: str
    comment: str
    created_at: datetime


class PublicIdeaSummaryResponse(BaseModel):
    id: int
    title: str
    idea_text: str
    industry: str
    target_audience: str
    country: str
    author_name: str
    author_stage: str
    latest_score: int
    latest_verdict: str
    upvotes_count: int
    feedback_count: int
    viewer_has_upvoted: bool = False
    created_at: datetime


class PublicIdeaDetailResponse(PublicIdeaSummaryResponse):
    latest_analysis: AnalysisVersionResponse
    feedback: list[FeedbackResponse]


class UpvoteToggleResponse(BaseModel):
    idea_id: int
    upvotes_count: int
    viewer_has_upvoted: bool
