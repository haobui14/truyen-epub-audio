"""build_speech_text must match the frontend and Android versions case for case."""

import json
from pathlib import Path

import pytest

from app.services.speech_text import build_speech_text

CASES = Path(__file__).resolve().parents[2] / "frontend" / "lib" / "speechTextCases.json"


def _cases():
    if not CASES.exists():  # backend checked out on its own
        return []
    return json.loads(CASES.read_text(encoding="utf-8"))


@pytest.mark.skipif(not CASES.exists(), reason="shared case table not present")
@pytest.mark.parametrize("case", _cases(), ids=lambda c: c["name"])
def test_matches_shared_cases(case):
    assert build_speech_text(case["title"], case["text"]) == case["expected"]


def test_missing_title_is_no_title():
    assert build_speech_text(None, "Một ngày nọ.") == "Một ngày nọ."
