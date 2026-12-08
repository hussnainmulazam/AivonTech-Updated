"""Configurable OAuth 2.0 / OIDC provider registry powered by Authlib."""

from dataclasses import dataclass
from typing import Any

from authlib.integrations.starlette_client import OAuth

from app.core.config import Settings, get_settings


@dataclass(frozen=True)
class OAuthProviderSpec:
    """Declarative configuration for an OAuth / OIDC identity provider."""

    name: str
    client_id_attr: str
    client_secret_attr: str
    redirect_uri_attr: str | None = None
    server_metadata_url: str | None = None
    authorize_url: str | None = None
    access_token_url: str | None = None
    userinfo_endpoint: str | None = None
    scope: str = "openid email profile"
    use_pkce: bool = True


@dataclass(frozen=True)
class OAuthUserProfile:
    """Normalized identity profile extracted from an OAuth provider."""

    provider: str
    provider_user_id: str
    email: str
    email_verified: bool
    name: str
    avatar_url: str | None = None


# Adding GitHub or Microsoft later only requires adding an entry here
# and providing CLIENT_ID / CLIENT_SECRET in Settings / .env.
OAUTH_PROVIDER_REGISTRY: dict[str, OAuthProviderSpec] = {
    "google": OAuthProviderSpec(
        name="google",
        client_id_attr="GOOGLE_CLIENT_ID",
        client_secret_attr="GOOGLE_CLIENT_SECRET",
        redirect_uri_attr="GOOGLE_REDIRECT_URI",
        server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
        scope="openid email profile",
        use_pkce=True,
    ),
    "github": OAuthProviderSpec(
        name="github",
        client_id_attr="GITHUB_CLIENT_ID",
        client_secret_attr="GITHUB_CLIENT_SECRET",
        authorize_url="https://github.com/login/oauth/authorize",
        access_token_url="https://github.com/login/oauth/access_token",
        userinfo_endpoint="https://api.github.com/user",
        scope="read:user user:email",
        use_pkce=True,
    ),
    "microsoft": OAuthProviderSpec(
        name="microsoft",
        client_id_attr="MICROSOFT_CLIENT_ID",
        client_secret_attr="MICROSOFT_CLIENT_SECRET",
        server_metadata_url="https://login.microsoftonline.com/common/v2.0/.well-known/openid-configuration",
        scope="openid email profile",
        use_pkce=True,
    ),
}


def build_oauth_registry(settings: Settings | None = None) -> OAuth:
    """Create and register enabled OAuth providers on an Authlib OAuth instance."""
    cfg = settings or get_settings()
    oauth = OAuth()

    for name, spec in OAUTH_PROVIDER_REGISTRY.items():
        client_id = getattr(cfg, spec.client_id_attr, "")
        client_secret = getattr(cfg, spec.client_secret_attr, "")
        if not client_id or not client_secret:
            continue

        client_kwargs: dict[str, Any] = {"scope": spec.scope}
        if spec.use_pkce:
            client_kwargs["code_challenge_method"] = "S256"

        register_kwargs: dict[str, Any] = {
            "name": name,
            "client_id": client_id,
            "client_secret": client_secret,
            "client_kwargs": client_kwargs,
        }
        if spec.server_metadata_url:
            register_kwargs["server_metadata_url"] = spec.server_metadata_url
        else:
            register_kwargs["authorize_url"] = spec.authorize_url
            register_kwargs["access_token_url"] = spec.access_token_url
            register_kwargs["userinfo_endpoint"] = spec.userinfo_endpoint

        oauth.register(**register_kwargs)

    return oauth


def get_oauth_client(provider: str, settings: Settings | None = None):
    """Return a configured Authlib OAuth client for the provider, or None if unconfigured."""
    cfg = settings or get_settings()
    if provider not in OAUTH_PROVIDER_REGISTRY:
        return None
    oauth = build_oauth_registry(cfg)
    return oauth.create_client(provider)


def get_provider_redirect_uri(provider: str, settings: Settings | None = None) -> str:
    """Compute the OAuth callback URL for a provider."""
    cfg = settings or get_settings()
    spec = OAUTH_PROVIDER_REGISTRY[provider]
    if spec.redirect_uri_attr:
        override = getattr(cfg, spec.redirect_uri_attr, None)
        if override:
            return override
    return f"{cfg.BACKEND_URL.rstrip('/')}{cfg.API_V1_PREFIX}/auth/{provider}/callback"


def extract_oauth_profile(provider: str, token: dict[str, Any], userinfo: dict[str, Any] | None = None) -> OAuthUserProfile:
    """Normalize claims/userinfo across OIDC and OAuth2 providers."""
    claims = dict(token.get("userinfo") or userinfo or {})

    provider_user_id = str(claims.get("sub") or claims.get("id") or "").strip()
    email = str(claims.get("email") or "").strip().lower()
    email_verified = bool(claims.get("email_verified", False))
    name = str(claims.get("name") or claims.get("login") or email.split("@")[0] or "AIvontech User").strip()
    avatar_url = claims.get("picture") or claims.get("avatar_url")

    if not provider_user_id or not email:
        raise ValueError(f"Incomplete profile returned by {provider} provider.")

    return OAuthUserProfile(
        provider=provider,
        provider_user_id=provider_user_id,
        email=email,
        email_verified=email_verified,
        name=name[:150],
        avatar_url=str(avatar_url) if avatar_url else None,
    )
