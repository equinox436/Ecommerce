"""Pytest bootstrap: make `shared` and the service packages importable."""

import sys
from pathlib import Path

# ai-services/ on sys.path so `import shared...` and `import chatbot.app.main` work.
sys.path.insert(0, str(Path(__file__).resolve().parent))
