"""Shared fixtures. All test data is synthetic; never add real messages or bank data."""

import pytest

from app.core.config import Settings


@pytest.fixture
def make_settings():
    """Build Settings from explicit values only, ignoring any local .env file."""

    def build(**values: object) -> Settings:
        return Settings(_env_file=None, **values)

    return build
