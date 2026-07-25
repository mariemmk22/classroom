from pydantic import BaseModel


class StatsResponse(BaseModel):
    total_users: int
    by_role: dict[str, int]
    suspended_count: int
