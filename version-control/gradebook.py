"""A small grade calculator for the Git and CI classroom exercise."""
from math import isfinite
from statistics import mean

PASS_MARK = 50


def grade(scores):
    """Return the unrounded average and a pass flag. Fifty is a pass."""
    if not scores:
        raise ValueError("enter at least one score")
    if any(type(s) not in (int, float) or not isfinite(s)
           or not 0 <= s <= 100 for s in scores):
        raise ValueError("scores must be finite numbers from 0 to 100")
    average = mean(scores)
    passed = average >= PASS_MARK
    return average, passed
