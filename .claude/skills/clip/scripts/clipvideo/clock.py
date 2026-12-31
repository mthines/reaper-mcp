"""How long each step took, so it is visible where the time goes."""
from __future__ import annotations

import contextlib
import time


class Clock:
    def __init__(self, say):
        self.say = say
        self.times: dict = {}

    @contextlib.contextmanager
    def step(self, name: str):
        start = time.monotonic()
        try:
            yield
        finally:
            took = time.monotonic() - start
            self.times[name] = round(self.times.get(name, 0) + took, 1)
            self.say(f"time  {name}: {took:.1f} s")
