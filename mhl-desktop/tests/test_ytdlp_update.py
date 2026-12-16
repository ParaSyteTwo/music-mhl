import sys
import time
from unittest.mock import MagicMock, patch
from pathlib import Path
import pytest

import bridge
from bridge import (
    Bridge,
    _is_outdated_ytdlp_error,
    _is_retryable_client_error,
    _bin,
    _USER_BIN_DIR,
    _AUTO_UPDATE_COOLDOWN,
)


def test_is_outdated_ytdlp_error():
    assert _is_outdated_ytdlp_error("Sign in to confirm you're not a bot") is True
    assert _is_outdated_ytdlp_error("HTTP Error 403: Forbidden") is True
    assert _is_outdated_ytdlp_error("ERROR: Unable to extract video data") is True
    assert _is_outdated_ytdlp_error("n-sig extraction failed") is True
    assert _is_outdated_ytdlp_error("Signature extraction failed") is True
    assert _is_outdated_ytdlp_error("Some random file error") is False
    assert _is_outdated_ytdlp_error("") is False


def test_bin_prioritizes_user_dir(tmp_path, monkeypatch):
    test_user_bin = tmp_path / "yt-dlp.exe"
    test_user_bin.write_text("fake binary")

    monkeypatch.setattr("bridge._USER_BIN_DIR", tmp_path)
    assert _bin("yt-dlp.exe") == str(test_user_bin)


def test_ytdlp_get_version():
    b = Bridge()
    with patch("subprocess.run") as mock_run:
        mock_run.return_value = MagicMock(returncode=0, stdout="2026.08.19\n", stderr="")
        res = b.ytdlp_get_version()
        assert res["success"] is True
        assert res["version"] == "2026.08.19"


def test_reactive_update_cooldown():
    b = Bridge()
    with patch.object(b, "ytdlp_update") as mock_update:
        mock_update.return_value = {"success": True, "status": "DONE"}

        # First trigger should succeed
        assert b._try_reactive_ytdlp_update() is True
        assert mock_update.call_count == 1

        # Second trigger within cooldown must return False and not invoke ytdlp_update
        assert b._try_reactive_ytdlp_update() is False
        assert mock_update.call_count == 1


def test_is_retryable_client_error():
    assert _is_retryable_client_error("YouTube may have enabled the SABR-only streaming experiment") is True
    assert _is_retryable_client_error("WARNING: Only images are available for download.") is True
    assert _is_retryable_client_error("ERROR: [youtube] HaEYUJ2aRHs: Requested format is not available.") is True
    assert _is_retryable_client_error("android_vr client https formats require a GVS PO Token") is True
    assert _is_retryable_client_error("HTTP Error 403: Forbidden") is True
    assert _is_retryable_client_error("Disk full") is False
    assert _is_retryable_client_error("") is False


def test_get_raw_audio_jumps_to_fallback_client_on_sabr(tmp_path, monkeypatch):
    temp_root = tmp_path / "mhl_audio_cache"
    monkeypatch.setattr(bridge, "_TEMP_AUDIO_DIR", temp_root)
    b = Bridge()

    calls = []

    def fake_run(args, **kwargs):
        calls.append(list(args))
        if len(calls) == 1:
            return MagicMock(
                returncode=1,
                stdout="",
                stderr="WARNING: SABR-only streaming experiment\nWARNING: Only images are available\nERROR: Requested format is not available",
            )
        out_path = Path(args[args.index("-o") + 1])
        out_path.write_bytes(b"M4A" * 8000)
        return MagicMock(returncode=0, stdout="", stderr="")

    mock_mutagen = MagicMock()
    mock_audio_info = MagicMock()
    mock_audio_info.info.length = 180.0
    mock_mutagen.File.return_value = mock_audio_info

    with (
        patch.dict(sys.modules, {"mutagen": mock_mutagen}),
        patch("bridge.subprocess.run", side_effect=fake_run),
        patch.object(b, "_try_reactive_ytdlp_update", return_value=False),
    ):
        res = b.get_raw_audio(
            "HaEYUJ2aRHs",
            "Dynamite",
            "BTS",
            [],
            expected_duration=180,
            return_path=True,
        )

    assert res["success"] is True
    assert len(calls) == 2
    assert "--extractor-args" not in calls[0]
    assert "--extractor-args" in calls[1]
    assert "youtube:player_client=android_sdkless" in calls[1]


def test_get_raw_audio_does_not_use_youtube_clients_for_animethemes(tmp_path, monkeypatch):
    temp_root = tmp_path / "mhl_audio_cache"
    monkeypatch.setattr(bridge, "_TEMP_AUDIO_DIR", temp_root)
    b = Bridge()

    calls = []

    def fake_run(args, **kwargs):
        calls.append(list(args))
        return MagicMock(returncode=1, stdout="", stderr="HTTP Error 403: Forbidden")

    with (
        patch("bridge.subprocess.run", side_effect=fake_run),
        patch.object(b, "_try_reactive_ytdlp_update", return_value=False),
    ):
        res = b.get_raw_audio(
            None,
            "Opening",
            "Anime",
            [],
            source_url="https://a.animethemes.moe/test.ogg",
            return_path=True,
        )

    assert res["success"] is False
    assert len(calls) == 1
    assert "--extractor-args" not in calls[0]


def test_download_video_jumps_to_fallback_client_on_sabr(tmp_path):
    video_dir = tmp_path / "Videos" / "MHL Music"
    calls = []

    def fake_run(args, **kwargs):
        calls.append(list(args))
        if len(calls) == 1:
            return MagicMock(
                returncode=1,
                stdout="",
                stderr="WARNING: Only images are available\nERROR: Requested format is not available",
            )
        out_path = Path(args[args.index("-o") + 1])
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_bytes(b"\x00\x00\x00\x20ftypmp42" + b"0" * 64)
        return MagicMock(returncode=0, stdout="", stderr="")

    with (
        patch("bridge.settings", {"video_download_folder": str(video_dir)}),
        patch("bridge.subprocess.run", side_effect=fake_run),
        patch.object(Bridge, "_try_reactive_ytdlp_update", return_value=False),
    ):
        res = Bridge().download_video("HaEYUJ2aRHs", quality="1080p", codec="av1", title="Dynamite", channel="BTS")

    assert res["success"] is True
    assert len(calls) == 2
    assert "--extractor-args" not in calls[0]
    assert "--extractor-args" in calls[1]
    assert "youtube:player_client=android_sdkless" in calls[1]
