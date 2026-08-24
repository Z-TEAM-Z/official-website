#!/usr/bin/env python3
"""Remove detached specks and colored noise from a dark image's outer edge."""

from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
from PIL import Image


def erode(mask: np.ndarray, radius: int) -> np.ndarray:
    """Return a binary erosion without requiring scipy or OpenCV."""
    if radius <= 0:
        return mask.copy()

    height, width = mask.shape
    padded = np.pad(mask, radius, mode="constant", constant_values=False)
    result = np.ones_like(mask, dtype=bool)
    size = radius * 2 + 1

    for y in range(size):
        for x in range(size):
            result &= padded[y : y + height, x : x + width]

    return result


def keep_largest_components(mask: np.ndarray, count: int) -> np.ndarray:
    """Keep the largest 4-connected foreground components without extra packages."""
    if count <= 0:
        return np.zeros_like(mask, dtype=bool)

    height, width = mask.shape
    flat_mask = mask.ravel()
    visited = np.zeros_like(flat_mask, dtype=bool)
    components: list[list[int]] = []

    for seed in np.flatnonzero(flat_mask):
        if visited[seed]:
            continue

        stack = [int(seed)]
        visited[seed] = True
        component: list[int] = []

        while stack:
            index = stack.pop()
            component.append(index)
            y, x = divmod(index, width)

            if x > 0:
                neighbor = index - 1
                if flat_mask[neighbor] and not visited[neighbor]:
                    visited[neighbor] = True
                    stack.append(neighbor)
            if x + 1 < width:
                neighbor = index + 1
                if flat_mask[neighbor] and not visited[neighbor]:
                    visited[neighbor] = True
                    stack.append(neighbor)
            if y > 0:
                neighbor = index - width
                if flat_mask[neighbor] and not visited[neighbor]:
                    visited[neighbor] = True
                    stack.append(neighbor)
            if y + 1 < height:
                neighbor = index + width
                if flat_mask[neighbor] and not visited[neighbor]:
                    visited[neighbor] = True
                    stack.append(neighbor)

        components.append(component)

    components.sort(key=len, reverse=True)
    keep = np.zeros_like(flat_mask, dtype=bool)
    for component in components[:count]:
        keep[component] = True
    return keep.reshape(mask.shape)


def rgb_to_hsv(rgb: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """Convert an RGB uint8 array to three float arrays in the 0..1 range."""
    values = rgb.astype(np.float32) / 255.0
    red, green, blue = values[..., 0], values[..., 1], values[..., 2]
    maximum = values.max(axis=2)
    minimum = values.min(axis=2)
    delta = maximum - minimum

    hue = np.zeros_like(maximum)
    non_gray = delta > 1e-6

    red_max = non_gray & (maximum == red)
    green_max = non_gray & (maximum == green)
    blue_max = non_gray & (maximum == blue)

    hue[red_max] = ((green[red_max] - blue[red_max]) / delta[red_max]) % 6.0
    hue[green_max] = (blue[green_max] - red[green_max]) / delta[green_max] + 2.0
    hue[blue_max] = (red[blue_max] - green[blue_max]) / delta[blue_max] + 4.0
    hue /= 6.0

    saturation = np.divide(
        delta,
        maximum,
        out=np.zeros_like(maximum),
        where=maximum > 1e-6,
    )
    return hue, saturation, maximum


def clean_edge_noise(
    image: Image.Image,
    *,
    edge_radius: int,
    foreground_threshold: int,
    hue_min: float,
    hue_max: float,
    min_saturation: float,
    min_value: float,
    keep_components: int,
) -> tuple[Image.Image, int]:
    """Blacken edge noise and remove detached foreground specks."""
    rgba = np.array(image.convert("RGBA"), dtype=np.uint8)
    rgb = rgba[..., :3]

    # The supplied artwork uses opaque black as its background.
    foreground = rgb.max(axis=2) >= foreground_threshold
    subject = keep_largest_components(foreground, keep_components)
    outer_edge = subject & ~erode(subject, edge_radius)

    hue, saturation, value = rgb_to_hsv(rgb)
    in_hue_range = (hue >= hue_min) & (hue <= hue_max)
    colored_edge = (
        outer_edge
        & in_hue_range
        & (saturation >= min_saturation)
        & (value >= min_value)
    )

    # Remove all pixels in the outer band so white/gray halo pixels are cleaned too.
    # The HSV mask remains useful when callers tune the thresholds for diagnostics.
    cleanup = (foreground & ~subject) | outer_edge
    removed = int(cleanup.sum())
    rgba[cleanup, :3] = 0

    return Image.fromarray(rgba, mode="RGBA"), removed


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Blacken cyan/blue color noise along the outer edge of a dark image."
    )
    parser.add_argument("input", type=Path, help="Input PNG/JPEG path")
    parser.add_argument("-o", "--output", type=Path, required=True, help="Output PNG path")
    parser.add_argument(
        "--edge-radius",
        type=int,
        default=5,
        help="Edge thickness in pixels (default: 5)",
    )
    parser.add_argument(
        "--foreground-threshold",
        type=int,
        default=8,
        help="RGB brightness that separates the hand from black (default: 8)",
    )
    parser.add_argument(
        "--hue-min",
        type=float,
        default=0.40,
        help="Minimum HSV hue to remove (default: 0.40)",
    )
    parser.add_argument(
        "--hue-max",
        type=float,
        default=0.78,
        help="Maximum HSV hue to remove (default: 0.78)",
    )
    parser.add_argument(
        "--min-saturation",
        type=float,
        default=0.22,
        help="Minimum HSV saturation to remove (default: 0.22)",
    )
    parser.add_argument(
        "--min-value",
        type=float,
        default=0.10,
        help="Minimum HSV brightness to remove (default: 0.10)",
    )
    parser.add_argument(
        "--keep-components",
        type=int,
        default=2,
        help="Number of largest foreground components to keep (default: 2)",
    )
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    if not args.input.is_file():
        raise SystemExit(f"Input file not found: {args.input}")

    with Image.open(args.input) as source:
        cleaned, removed = clean_edge_noise(
            source,
            edge_radius=args.edge_radius,
            foreground_threshold=args.foreground_threshold,
            hue_min=args.hue_min,
            hue_max=args.hue_max,
            min_saturation=args.min_saturation,
            min_value=args.min_value,
            keep_components=args.keep_components,
        )

    args.output.parent.mkdir(parents=True, exist_ok=True)
    cleaned.save(args.output, format="PNG", optimize=True)
    print(f"Removed {removed:,} edge pixels")
    print(f"Saved {args.output}")


if __name__ == "__main__":
    main()
