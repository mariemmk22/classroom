"""
Middleware qui ajoute les headers de sécurité HTTP recommandés
(protection XSS, clickjacking, MIME sniffing, etc.)
"""
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next) -> Response:
        response = await call_next(request)

        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = (
            "geolocation=(), microphone=(), camera=()"
        )
        response.headers["Strict-Transport-Security"] = (
            "max-age=63072000; includeSubDomains; preload"
        )
        # Supprime le header qui révèle la stack technique.
        # MutableHeaders n'a pas de .pop() (contrairement à un dict) : on
        # utilise `del` protégé par une vérification d'appartenance.
        if "Server" in response.headers:
            del response.headers["Server"]

        return response
