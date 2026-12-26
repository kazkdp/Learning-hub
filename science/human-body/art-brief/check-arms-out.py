#!/usr/bin/env python3
"""Checks the arms-out paintings (REQUEST.md, part 7): python3 science/human-body/art-brief/check-arms-out.py [name ...]
Needs pillow, numpy and scipy. Says OK or FAIL for each picture in arms-out/, and why."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = Path(__file__).resolve().parent / 'arms-out'
ON_THE_BODY = ('bones', 'muscles')      # laid exactly on top of the main body
N = 1024


def shape(name):
    im = Image.open(HERE / (name + '.webp')).convert('RGB')
    a = np.asarray(im.resize((N, N), Image.LANCZOS)).astype(int)
    pink = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]
    return im.size, a, pink < 115


def check(name):
    bad = []
    (w, h), a, M = shape(name)
    if w != h:
        return [f'not square: {w} by {h}']
    if w < 1024:
        bad.append(f'too small: {w} across')
    rim = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    if (np.abs(rim - [255, 0, 255]).max(1) > 60).mean() > .01:
        bad.append('the page is not flat magenta #FF00FF up to the edge, or the person touches the edge')
    lab, n = nd.label(M)
    size = nd.sum(M, lab, range(1, n + 1)) if n else np.zeros(1)
    if size.max() < .08 * N * N:
        return bad + ['no person found']
    if (size > 150).sum() > 1:
        bad.append('something lies apart from the person')
    M = lab == 1 + size.argmax()
    ys, xs = np.where(M)
    top, low, left, right = ys.min(), ys.max(), xs.min(), xs.max()
    tall, mid = low - top, (left + right) / 2
    if tall < .8 * N:
        bad.append('the person is too small in the picture')
    if abs(mid - N / 2) > .04 * N:
        bad.append('the person is not in the middle')
    if (right - left) < .62 * tall:
        bad.append('the arms are not held out far enough')
    hands = [ys[xs < left + .03 * N].mean(), ys[xs > right - .03 * N].mean()]
    if abs(hands[0] - hands[1]) > .05 * N:
        bad.append('one hand is higher than the other')
    if not .1 < (np.mean(hands) - top) / tall < .52:
        bad.append('the hands are not level with the chest')
    turned = M[:, np.clip((2 * mid - np.arange(N)).astype(int), 0, N - 1)]
    if (M & turned).sum() / (M | turned).sum() < .85:
        bad.append('left and right do not match')
    row = M[int(low - .2 * tall), left:right]
    if nd.label(row)[1] < 2:
        bad.append('no magenta between the legs')
    if name in ON_THE_BODY:
        B = shape('body')[2]
        same = (M & B).sum() / (M | B).sum()
        if same < .93:
            bad.append(f'does not lie on the main body: {same:.0%} the same, 93% needed')
    return bad


if __name__ == '__main__':
    names = sys.argv[1:] or sorted(p.stem for p in HERE.glob('*.webp'))
    failed = 0
    for name in names:
        bad = check(name)
        failed += bool(bad)
        print(('FAIL ' if bad else 'OK   ') + name + ('' if not bad else ': ' + '; '.join(bad)))
    sys.exit(1 if failed else 0)
