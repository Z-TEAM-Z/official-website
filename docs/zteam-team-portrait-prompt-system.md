# ZTEAM Team Portrait Prompt System

Reusable prompt package for the first four ZTEAM homepage team portraits.

Use the locked style prompt, shared negative prompt, and continuity rules unchanged for every member. For each new person, duplicate the variable template and change only the identity, role, pose, clothing, prop, and temperament fields. The role labels below align with the first four roles currently presented on the homepage; replace each `{{NAME}}` token with an approved real name before public use.

## Generation Contract

Create one image per member at a 4:5 portrait aspect ratio. Show the full figure with a small, consistent margin around the silhouette. Assemble each generation request in this order:

1. Locked master style prompt
2. One member variable block
3. Shared negative prompt

## Locked Master Style Prompt

```text
Minimal 2D full-body character illustration with strong contour-line emphasis.
Clean black outlines, simplified adult figure, modern explainer-style drawing, highly graphic and stylized.

The character should be primarily line art, not a fully filled flat illustration.
Keep the face, hair, shirt, arms, and most upper-body areas mostly unfilled, using negative space and contour lines as the main visual language.
Hair should be drawn mostly with outline and a small amount of stipple shading only, not as a solid black mass.
Skin should remain unfilled or nearly unfilled, with no realistic skin-tone rendering.

Use solid dark fill selectively and sparingly:
mainly for the trousers, shoes, and at most one small secondary clothing area or object detail.
The lower body should carry most of the dark visual weight.
The upper body should stay light, open, and line-based.

Use halftone stipple / pointillism texture only in small controlled areas such as hair shadow, collar shadow, fabric folds, shoe shadow, or a prop edge.
Do not use broad soft shading or painterly depth.

Background:
a warm ivory or soft parchment rounded-rectangle panel with very subtle pale mineral-blue haze and restrained sand-gold glow near the edges.
The background should stay quiet, flat, and minimal, with lots of clean negative space.
No bold blue background, no large cloud-like abstract shapes, no big circular gradient forms, no busy atmosphere.

Overall feeling:
calm, intelligent, graphic, line-driven, editorial but not realistic, like a refined monochrome explainer illustration adapted to a premium AI website.

Include a clean soft oval ground shadow under the feet.

Do not make it painterly, realistic, fashion-sketch-like, or fully color-blocked.
```

## Shared Negative Prompt

```text
solid black hair mass, filled upper body, skin-tone rendering, fully colored face, flat full-body color blocking, decorative background blobs, large soft circles, cloud-like backdrop shapes, painterly shading, fashion illustration, realistic portrait, graphite sketch, poster-like gradient composition
```

## Continuity Rules

```text
Keep the same contour-line emphasis, the same upper-body restraint, the same lower-body dark-fill logic, and the same quiet warm-ivory background behavior across the whole roster.
Differentiate members through pose, props, clothing cuts, silhouette nuance, and temperament rather than through rendering style changes.
Do not let one member become more realistic, more painterly, or more color-filled than the others.
Treat new members as additions to the same visual family, not as a new style direction.
```

## Member 01: Creative Direction

```text
Character:
{{MEMBER_01_NAME}}, Creative Direction.

Pose:
Relaxed three-quarter standing pose, weight on one leg. One hand holds a slim folded layout sheet at hip height; the other makes a small, decisive framing gesture near the chest.

Clothing:
Light open-collar overshirt with a simple white tee, dark straight-leg trousers, and dark low-profile shoes. Keep the overshirt and tee primarily contour-only; concentrate the solid dark fill on the trousers and shoes.

Props:
One small folded layout sheet with only a few abstract grid lines, no readable text.

Expression:
Calm, observant, and exacting; a subtle confident half-smile.

Placement:
Homepage team-gallery portrait, 4:5 canvas, full figure, consistent breathing room around the silhouette.

The pose and prop should subtly reflect creative direction. Keep the illustration line-first and selectively filled. Do not make the face realistic. Do not fill the upper body heavily.
```

## Member 02: Spatial Interface Lead

```text
Character:
{{MEMBER_02_NAME}}, Spatial Interface Lead.

Pose:
Upright three-quarter standing pose, shoulders angled slightly toward the viewer. One hand presents a small thin wireframe panel; the other rests naturally in a trouser pocket.

Clothing:
Light long-sleeve button shirt with sleeves casually rolled once, dark tailored trousers, and dark simple shoes. Keep the shirt outline-led and unfilled; retain solid dark fill for the trousers and shoes.

Props:
One small rectangular wireframe panel with sparse perspective lines and no readable text, interface icons, or glow.

Expression:
Thoughtful, composed, and quietly curious.

Placement:
Homepage team-gallery portrait, 4:5 canvas, full figure, consistent breathing room around the silhouette.

The pose and prop should subtly reflect spatial interface design. Keep the illustration line-first and selectively filled. Do not make the face realistic. Do not fill the upper body heavily.
```

## Member 03: Motion Narrative

```text
Character:
{{MEMBER_03_NAME}}, Motion Narrative.

Pose:
Gentle mid-step pose with the torso turned slightly to the side. One hand holds three tiny staggered storyboard cards; the free hand traces a short, restrained directional arc.

Clothing:
Light structured jacket over a plain top, dark tapered trousers, and dark shoes. Render the jacket and top mostly as contour lines and negative space; use solid dark fill only for the trousers, shoes, and the edge of one storyboard card.

Props:
Three small blank storyboard cards with minimal frame marks, no readable text, no cinematic effects, and no floating particles.

Expression:
Warm, attentive, and rhythm-aware.

Placement:
Homepage team-gallery portrait, 4:5 canvas, full figure, consistent breathing room around the silhouette.

The pose and prop should subtly reflect motion storytelling. Keep the illustration line-first and selectively filled. Do not make the face realistic. Do not fill the upper body heavily.
```

## Member 04: Prototype Engineering

```text
Character:
{{MEMBER_04_NAME}}, Prototype Engineering.

Pose:
Grounded front-facing standing pose with a slight lean forward. One hand carries a thin closed laptop vertically against the thigh; the other lightly adjusts one sleeve cuff.

Clothing:
Light crew-neck knit or overshirt with sleeves pushed up slightly, dark utility-cut trousers, and dark practical shoes. Keep the knit or overshirt predominantly contour-only; concentrate the solid dark fill on the trousers, shoes, and one narrow laptop edge.

Props:
One thin closed laptop with a plain cover, no logo, code, screen, or readable text.

Expression:
Focused, pragmatic, and approachable.

Placement:
Homepage team-gallery portrait, 4:5 canvas, full figure, consistent breathing room around the silhouette.

The pose and prop should subtly reflect prototype engineering. Keep the illustration line-first and selectively filled. Do not make the face realistic. Do not fill the upper body heavily.
```

## New Member Template

Copy this block when the team expands. Do not edit the locked prompt, shared negative prompt, or continuity rules above unless a proven generation failure requires a system-wide refresh.

```text
Character:
{{MEMBER_NAME}}, {{ROLE}}.

Pose:
{{POSE_DESCRIPTION}}.

Clothing:
{{LIGHT_UPPER_BODY_GARMENT}}, dark {{TROUSERS_CUT}}, and dark {{SHOE_STYLE}}. Keep the upper body mostly unfilled and concentrate solid dark fill on the lower body.

Props:
{{ONE_SMALL_ROLE_RELEVANT_PROP}}, with no readable text, logo, or decorative effects.

Expression:
{{TEMPERAMENT}}.

Placement:
Homepage team-gallery portrait, 4:5 canvas, full figure, consistent breathing room around the silhouette.

The pose and prop should subtly reflect the person's role. Keep the illustration line-first and selectively filled. Do not make the face realistic. Do not fill the upper body heavily.
```

## Expansion Checklist

- Preserve the exact locked master style prompt, shared negative prompt, and continuity rules.
- Add new members only by appending a completed copy of the new member template.
- Differentiate people with a pose, one compact role cue, clothing silhouette, and temperament.
- Keep every prop small and text-free so the portrait remains the primary subject.
- Verify that the trousers and shoes, not the upper body or hair, carry the darkest visual weight.
