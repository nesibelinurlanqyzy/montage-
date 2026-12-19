# Procedural 3D voxel Christmas tree: assembly animation

Output: `../Christmas_Tree_3D_Assembly_4K.mp4` (2160×3840, 9:16, 30 fps, 20 s, 600 frames)

The whole video is built by code in `christmas_tree_3d.py`. No image is used as a texture. About 150,000 cubes make up the scene, and each one is a real 3D box rasterised with a z-buffer (numba), at 2× supersampling.

| Part | Builder |
|---|---|
| Trunk (tapered, root flare) | `make_trunk` |
| 17 levels of drooping branches, with needles on every stem voxel | `make_branches` |
| Snow on the branches | `dust_snow` |
| Snow on the ground | `make_ground` |
| Red and gold mirror-ball ornaments | `make_ornaments` |
| Spiral garland whose 72 bulbs light up one after another | `make_garland` |
| Faceted five-pointed star | `make_star` |
| Slow drift and the reveal turn | `camera_pose` |

Timeline:
- 0–3 s: particles drift in.
- 3–7 s: trunk, then branches from the bottom up.
- 7–11 s: ornaments.
- 11–15 s: garland and lights.
- 15–17 s: the star.
- 17–20 s: the camera turns around the finished tree.

The lower 35% of the frame types the real builder functions while they run.

```bash
pip install numpy numba opencv-python-headless pillow pygments   # + ffmpeg
python3 christmas_tree_3d.py                  # full MP4
python3 christmas_tree_3d.py --preview 5,12,19
```
Font: JetBrains Mono (OFL) in `fonts/`.
