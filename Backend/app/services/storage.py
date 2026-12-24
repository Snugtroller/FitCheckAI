"""File storage behind a small interface so it can later be swapped for Supabase Storage.

Files are addressed by an opaque key ("uploads/<uuid>.jpg"), never by a
user-supplied filename. Nothing here is served as a public static directory.
"""

import uuid
from pathlib import Path

from app.core.config import get_settings


class LocalStorage:
    def __init__(self, upload_dir: Path, output_dir: Path):
        self.roots = {"uploads": upload_dir, "outputs": output_dir}
        for root in self.roots.values():
            root.mkdir(parents=True, exist_ok=True)

    def save(self, area: str, data: bytes, ext: str = "jpg") -> str:
        key = f"{area}/{uuid.uuid4().hex}.{ext}"
        self.path(key).write_bytes(data)
        return key

    def path(self, key: str) -> Path:
        area, _, name = key.partition("/")
        root = self.roots.get(area)
        if root is None or not name or "/" in name or "\\" in name or ".." in name:
            raise ValueError("Invalid storage key")
        return root / name

    def read(self, key: str) -> bytes:
        return self.path(key).read_bytes()

    def delete(self, key: str) -> None:
        self.path(key).unlink(missing_ok=True)


_storage: LocalStorage | None = None


def get_storage() -> LocalStorage:
    global _storage
    if _storage is None:
        s = get_settings()
        _storage = LocalStorage(s.upload_dir, s.output_dir)
    return _storage
