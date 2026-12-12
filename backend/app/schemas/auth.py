from uuid import UUID

from pydantic import BaseModel


class AuthSession(BaseModel):
    user_id: UUID
    role: str = "authenticated"
