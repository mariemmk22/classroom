from pydantic import BaseModel


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class RefreshRequest(BaseModel):
    refresh_token: str


class LoginResponse(BaseModel):
    """
    Réponse de /auth/login.
    - Si l'utilisateur n'a pas activé le MFA : access_token/refresh_token sont renvoyés directement.
    - Si le MFA est activé : mfa_required=True et un temp_token (courte durée, non utilisable
      pour accéder aux ressources) est renvoyé ; le client doit ensuite appeler /auth/mfa/verify.
    """

    mfa_required: bool = False
    access_token: str | None = None
    refresh_token: str | None = None
    temp_token: str | None = None
    token_type: str = "bearer"
