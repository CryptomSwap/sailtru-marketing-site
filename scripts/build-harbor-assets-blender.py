"""Build the low-poly SailTru harbor set and export web-ready GLBs.

Run with:
  node scripts/run-blender-harbor-assets.mjs
  (or: blender --background --python scripts/build-harbor-assets-blender.py)

Exports to public/models/harbor/:
  sailboat.glb    daysailer with fitted deck, cambered sails and inset portlights
  boats.glb       supporting sloops, fishing vessel and dinghy
  buoy.glb        an evidence buoy (Band material is recoloured in code for the selected finding)
  lighthouse.glb  tower, lantern gallery, breakwater and LighthouseLamp anchor
  dock.glb        quay, jetty, workshop (WorkshopWindow_* nodes), crane (CraneSlew / CraneTrolley /
                  CraneHook), Berth and RefitFX
  terrain.glb     Headland, TownHill, FarRidge, Reef, Islet_* (trees and houses baked in)
  props.glb       Rock_A through Rock_C (daylight props remain in the proof)

Blender-generated: every mesh in the files above.
Hand-built in code (src/components/harbor/three/): water, night sky, foam rings, contact
shadows, route ribbons, crane cable, ping rings, ink outlines and the toon materials.

Draco-compressed, texture-free meshes with named palette materials (base colours stored linear, as glTF expects).
Coordinates: Blender X = story direction, -Y = toward the camera, Z = up (exported Y-up).
"""

from __future__ import annotations

import math
import random
from pathlib import Path

import bmesh
import bpy
from mathutils import Matrix, Vector


ROOT = Path(__file__).resolve().parents[1]
MODEL_DIR = ROOT / "public" / "models" / "harbor"
PREVIEW_DIR = ROOT / "artifacts" / "renders" / "harbor"
MODEL_DIR.mkdir(parents=True, exist_ok=True)
PREVIEW_DIR.mkdir(parents=True, exist_ok=True)

# The harbor palette (sRGB). Cobalt is reserved for the business and the recommended action.
PALETTE = {
    "ink": "#22252b",
    "cobalt": "#2448e0",
    "cobaltDeep": "#1a35ad",
    "cream": "#f7f2e7",
    "sail": "#fbf7ee",
    "paper": "#efe8da",
    "sand": "#ddd3bf",
    "sandDark": "#cfc4ad",
    "rock": "#c6bba3",
    "rockDark": "#a99e87",
    "sage": "#aab09a",
    "sageDark": "#8f9883",
    "wood": "#b9a486",
    "woodDark": "#8c7a62",
    "roof": "#8e8576",
    "roofAlt": "#9c917f",
    "glass": "#3a3f48",
    "glow": "#ffe2a0",
    "stone": "#d9cfba",
    "stoneDark": "#c9bea6",
    "beak": "#d4a85a",
    "band": "#22252b",
    "alloy": "#92aecb",
    "teak": "#a8774a",
    "ice": "#85cdf9",
    "warm": "#ffd991",
    "swell": "#48bcff",
    "slate": "#253d60",
    "brass": "#dcaa68",
}


def srgb_to_linear(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_linear(hex_color: str):
    h = hex_color.lstrip("#")
    return tuple(srgb_to_linear(int(h[i : i + 2], 16) / 255) for i in (0, 2, 4))


def material(key: str):
    name = f"pal_{key}"
    existing = bpy.data.materials.get(name)
    if existing:
        return existing
    mat = bpy.data.materials.new(name)
    rgb = hex_linear(PALETTE[key])
    mat.diffuse_color = (*rgb, 1.0)
    if mat.node_tree is None:
        mat.use_nodes = True  # Blender < 5 creates materials without a node tree
    bsdf = mat.node_tree.nodes.get("Principled BSDF") if mat.node_tree else None
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.8
        if key == "glow":
            if "Emission Color" in bsdf.inputs:
                bsdf.inputs["Emission Color"].default_value = (*rgb, 1.0)
                bsdf.inputs["Emission Strength"].default_value = 1.0
    return mat


def reset_scene() -> None:
    for obj in list(bpy.data.objects):
        bpy.data.objects.remove(obj, do_unlink=True)
    for collection in (bpy.data.meshes, bpy.data.materials, bpy.data.metaballs, bpy.data.curves, bpy.data.cameras, bpy.data.lights):
        for block in list(collection):
            collection.remove(block)


# ------------------------------------------------------------------ #
# Mesh helpers (bmesh, so nothing depends on operator context)        #
# ------------------------------------------------------------------ #


def link(obj, parent=None):
    bpy.context.scene.collection.objects.link(obj)
    if parent is not None:
        obj.parent = parent
    return obj


def empty(name, location=(0, 0, 0), parent=None):
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_size = 0.3
    obj.location = location
    return link(obj, parent)


def finish(name, bm, mats, parent=None, smooth=False, location=None, recalc=True):
    """Turn a bmesh into an object. `mats` is a key or a list of keys (face.material_index order).

    Normals are recalculated to point outward: the ink outlines are inverted hulls,
    so an inward-facing part would be painted over by its own outline.
    """
    keys = [mats] if isinstance(mats, str) else list(mats)
    mesh = bpy.data.meshes.new(f"{name}_mesh")
    if recalc and bm.faces:
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.normal_update()
    bm.to_mesh(mesh)
    bm.free()
    for key in keys:
        mesh.materials.append(material(key))
    for poly in mesh.polygons:
        poly.use_smooth = smooth
    obj = bpy.data.objects.new(name, mesh)
    if location is not None:
        obj.location = location
    return link(obj, parent)


def bm_box(bm, center, size, mat_index=0, bevel=0.0):
    """Add an axis-aligned box to `bm`."""
    geom = bmesh.ops.create_cube(bm, size=1.0)
    verts = geom["verts"]
    bmesh.ops.scale(bm, vec=Vector(size), verts=verts)
    bmesh.ops.translate(bm, vec=Vector(center), verts=verts)
    faces = list({f for v in verts for f in v.link_faces})
    for f in faces:
        f.material_index = mat_index
    if bevel > 0:
        edges = list({e for v in verts for e in v.link_edges})
        try:
            bmesh.ops.bevel(bm, geom=edges + verts, offset=bevel, offset_type="OFFSET", segments=1, profile=0.5, affect="EDGES", clamp_overlap=True)
        except TypeError:
            pass
    return verts


def bm_beam(bm, p0, p1, thickness, mat_index=0):
    """A square beam between two points."""
    a, b = Vector(p0), Vector(p1)
    d = b - a
    length = d.length
    geom = bmesh.ops.create_cube(bm, size=1.0)
    verts = geom["verts"]
    bmesh.ops.scale(bm, vec=Vector((length, thickness, thickness)), verts=verts)
    rot = d.normalized().to_track_quat("X", "Z").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=Matrix.Translation((a + b) / 2) @ rot, verts=verts)
    for v in verts:
        for f in v.link_faces:
            f.material_index = mat_index
    return verts


def bm_cyl(bm, base, r1, r2, height, segments=12, mat_index=0, axis="Z"):
    """Cylinder / cone standing on `base` (axis Z), or lying along X / Y."""
    geom = bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segments, radius1=r1, radius2=r2, depth=height)
    verts = geom["verts"]
    bmesh.ops.translate(bm, vec=Vector((0, 0, height / 2)), verts=verts)
    if axis == "X":
        bmesh.ops.rotate(bm, cent=Vector((0, 0, 0)), matrix=Matrix.Rotation(math.pi / 2, 3, "Y"), verts=verts)
    elif axis == "Y":
        bmesh.ops.rotate(bm, cent=Vector((0, 0, 0)), matrix=Matrix.Rotation(-math.pi / 2, 3, "X"), verts=verts)
    bmesh.ops.translate(bm, vec=Vector(base), verts=verts)
    for v in verts:
        for f in v.link_faces:
            f.material_index = mat_index
    return verts


def bm_ico(bm, center, radius, subdiv=1, scale=(1, 1, 1), jitter=0.0, rng=None, mat_index=0, floor=None):
    geom = bmesh.ops.create_icosphere(bm, subdivisions=subdiv, radius=radius)
    verts = geom["verts"]
    rng = rng or random.Random(1)
    for v in verts:
        if jitter:
            v.co *= 1 + (rng.random() - 0.5) * 2 * jitter
        v.co.x *= scale[0]
        v.co.y *= scale[1]
        v.co.z *= scale[2]
        if floor is not None and v.co.z < floor:
            v.co.z = floor
        v.co += Vector(center)
    for v in verts:
        for f in v.link_faces:
            f.material_index = mat_index
    return verts


def bm_prism(bm, profile_xz, y0, y1, mat_index=0):
    """Extrude a convex XZ polygon from y0 to y1 (used for gable roofs and hull details)."""
    front = [bm.verts.new((x, y0, z)) for x, z in profile_xz]
    back = [bm.verts.new((x, y1, z)) for x, z in profile_xz]
    faces = [bm.faces.new(front[::-1]), bm.faces.new(back)]
    n = len(profile_xz)
    for i in range(n):
        j = (i + 1) % n
        faces.append(bm.faces.new((front[i], front[j], back[j], back[i])))
    for f in faces:
        f.material_index = mat_index
    return front + back


def bm_grid_surface(bm, corner_fn, rows, cols, mat_index=0):
    """A surface patch from a function (u, v) -> point."""
    grid = [[bm.verts.new(corner_fn(c / cols, r / rows)) for c in range(cols + 1)] for r in range(rows + 1)]
    for r in range(rows):
        for c in range(cols):
            f = bm.faces.new((grid[r][c], grid[r][c + 1], grid[r + 1][c + 1], grid[r + 1][c]))
            f.material_index = mat_index
    return grid


def solidify(obj, thickness):
    mod = obj.modifiers.new("solid", "SOLIDIFY")
    mod.thickness = thickness
    mod.offset = 0
    return mod


# ------------------------------------------------------------------ #
# Shared props                                                        #
# ------------------------------------------------------------------ #


def tree(bm, base, height, rng, kind="round", trunk_index=0, leaf_index=1, leaf_dark_index=2):
    x, y, z = base
    bm_cyl(bm, (x, y, z - 0.1), 0.09 * height, 0.06 * height, 0.42 * height, 6, trunk_index)
    if kind == "pine":
        for i, (rr, hh, zz) in enumerate(((0.42, 0.55, 0.3), (0.34, 0.5, 0.58), (0.24, 0.42, 0.82))):
            bm_cyl(bm, (x, y, z + zz * height), rr * height, 0.02, hh * height, 7, leaf_dark_index if i == 0 else leaf_index)
    else:
        bm_ico(bm, (x, y, z + 0.62 * height), 0.36 * height, 1, (1, 1, 1.15), 0.12, rng, leaf_index)
        bm_ico(bm, (x + 0.16 * height, y - 0.08 * height, z + 0.48 * height), 0.24 * height, 1, (1, 1, 1), 0.1, rng, leaf_dark_index)


def house(bm, base, w, d, h, rng, wall=0, roof=1, glass=2, door=3, facing=-1):
    """Coastal cottage with a dressed gable, chimney, framed windows and a sill."""
    x,y,z = base
    bm_box(bm,(x,y,z+h*.45),(w,d,h*1.1),wall)
    eave = z+h
    peak = eave + w*rng.uniform(.32,.49)
    fy = y+facing*d/2
    bm_prism(bm,[(x-w/2,eave),(x+w/2,eave),(x,peak)],y-d/2,y+d/2,wall)
    for side in (-1,1):
        end = x+side*(w/2+.115)
        bm_prism(bm,[(x,peak),(end,eave-.075),(end,eave+.012),(x,peak+.09)],
                 y-d/2-.115,y+d/2+.115,roof)
        bm_beam(bm,(end,fy+facing*.125,eave-.05),(x,fy+facing*.125,peak+.06),.065,door)
        wx = x + side*w*.294
        bm_box(bm,(wx,fy+facing*.018,z+.568*h),(.21*w,.052,.344*h),door)
        for split in (-1,1):
            bm_box(bm,(wx+split*.044*w,fy+facing*.05,z+.57*h),(.073*w,.032,.253*h),glass)
        bm_box(bm,(wx,fy+facing*.08,z+.4*h),(.24*w,.126,.05),roof)
        bm_box(bm,(x+side*(w/2+.014),y,z+.585*h),(.04,.19*d,.22*h),glass)
    bm_box(bm,(x,fy+facing*.018,z+h*.28),(.16*w,.07,h*.56),door)
    bm_box(bm,(x,fy+facing*.105,z+h*.61),(.24*w,.28,.063),roof)
    if w > 1.6:
        bm_cyl(bm,(x,fy-.07,eave+.24*(peak-eave)),.068*w,.068*w,.15,10,door,"Y")
        bm_cyl(bm,(x,fy,eave+.24*(peak-eave)),.041*w,.041*w,.09,10,glass,"Y")
    if rng.random() < .84:
        cx = x + rng.choice((-1,1))*.28*w
        bm_box(bm,(cx,y+.15*d,(peak+eave)/2),(.13*w,.16*d,peak-eave+.3),door)
        bm_box(bm,(cx,y+.15*d,peak+.18),(.155*w,.19*d,.075),roof)


def heightfield(name, size, res, bumps, rng, base=-0.4, noise=0.12, edge=0.18, colours=("sand", "sage", "rock", "sageDark"), parent=None):
    """A flat-shaded hill. Faces are coloured by height and slope: sand shore, sage grass, rock faces."""
    sx, sy = size
    nx, ny = res
    bm = bmesh.new()

    def height(px, py):
        h = 0.0
        for cx, cy, rx, ry, hh in bumps:
            h += hh * math.exp(-(((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2))
        ex = min(1.0, (sx / 2 - abs(px)) / (sx * edge))
        ey = min(1.0, (sy / 2 - abs(py)) / (sy * edge))
        fall = max(0.0, min(ex, ey))
        return base + (h * (1 + (rng.random() - 0.5) * noise * 2) - base) * (fall ** 0.7) if h > 0 else base

    grid = []
    for j in range(ny + 1):
        row = []
        for i in range(nx + 1):
            px = -sx / 2 + sx * i / nx + (rng.random() - 0.5) * sx / nx * 0.3
            py = -sy / 2 + sy * j / ny + (rng.random() - 0.5) * sy / ny * 0.3
            row.append(bm.verts.new((px, py, height(px, py))))
        grid.append(row)
    for j in range(ny):
        for i in range(nx):
            quad = (grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i])
            for tri in ((quad[0], quad[1], quad[2]), (quad[0], quad[2], quad[3])):
                f = bm.faces.new(tri)
                f.normal_update()
                zc = sum(v.co.z for v in tri) / 3
                steep = f.normal.z < 0.72
                if zc < 0.35:
                    f.material_index = 0
                elif steep:
                    f.material_index = 2 if f.normal.z < 0.55 else 3
                else:
                    f.material_index = 1
    # Skirt down to the seabed so the hill reads as solid from low angles.
    # Smooth shading: toon bands then follow the landform instead of every triangle.
    obj = finish(name, bm, list(colours), parent=parent, smooth=True, recalc=False)
    return obj, height


# ------------------------------------------------------------------ #
# Export / preview                                                    #
# ------------------------------------------------------------------ #


def export(root, filename):
    bpy.ops.object.select_all(action="DESELECT")
    root.select_set(True)
    for child in root.children_recursive:
        child.select_set(True)
    bpy.context.view_layer.objects.active = root
    kwargs = dict(
        filepath=str(MODEL_DIR / filename),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        # Draco keeps the set small; the decoder is self-hosted under public/draco/.
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=7,
        export_draco_position_quantization=14,
        export_draco_normal_quantization=10,
        export_draco_color_quantization=10,
        export_draco_generic_quantization=12,
    )
    try:
        bpy.ops.export_scene.gltf(export_texcoords=filename in ("boats.glb", "sailboat.glb"), **kwargs)
    except TypeError:
        bpy.ops.export_scene.gltf(**kwargs)
    size = (MODEL_DIR / filename).stat().st_size
    print(f"GLB={MODEL_DIR / filename} ({size / 1024:.1f} KB)")


def preview(filename, target=(0, 0, 1), distance=14, elevation=0.28, azimuth=-0.35, lens=50):
    """Workbench proof render (flat material colours + outlines) into artifacts/renders/harbor."""
    scene = bpy.context.scene
    cam_data = bpy.data.cameras.new("PreviewCam")
    cam_data.lens = lens
    cam = bpy.data.objects.new("PreviewCam", cam_data)
    link(cam)
    t = Vector(target)
    cam.location = t + Vector((math.sin(azimuth) * math.cos(elevation), -math.cos(azimuth) * math.cos(elevation), math.sin(elevation))) * distance
    cam.rotation_euler = (t - cam.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = cam
    try:
        scene.render.engine = "BLENDER_WORKBENCH"
        shading = scene.display.shading
        shading.light = "STUDIO"
        shading.color_type = "MATERIAL"
        shading.show_object_outline = True
        shading.show_cavity = True
        shading.background_type = "VIEWPORT"
        shading.background_color = hex_linear("#f5f0e6")
    except (AttributeError, TypeError):
        pass
    scene.render.resolution_x = 960
    scene.render.resolution_y = 600
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(PREVIEW_DIR / filename)
    try:
        bpy.ops.render.render(write_still=True)
        print(f"PREVIEW={PREVIEW_DIR / filename}")
    except RuntimeError as error:
        print(f"preview skipped: {error}")
    bpy.data.objects.remove(cam, do_unlink=True)


# ------------------------------------------------------------------ #
# Sailboat                                                            #
# ------------------------------------------------------------------ #


def sloop(root, prefix=""):
    """The two arcs of the SailTru mark on a modern, hard-chined daysailer."""
    hero = not prefix
    count = 72 if hero else 40
    # The sections transition from a flat transom to a fine, overhanging bow.
    bm = bmesh.new()
    def loft(bm, contours):
        previous = None
        for material_index, points in contours:
            ring = [bm.verts.new(p) for p in points]
            if previous is None:
                bm.faces.new(ring).material_index = material_index
            else:
                for i in range(len(ring)):
                    f = bm.faces.new((previous[i-1], previous[i], ring[i], ring[i-1]))
                    f.material_index = material_index
            previous = ring
        bm.faces.new(previous).material_index = material_index

    def station(a, stern, bow, beam):
        # Cut off the ellipse aft at a transom, easing into the quarters.
        raw = .5 - .5*math.cos(a)
        u = max(0, (raw-.0625)/.9375)
        x = stern + (bow-stern)*u
        y = beam * math.sin(a) * (1.225 - .53*raw) * (1-raw)**.21
        sheer = .70 + .028*(1-u)**6 + .51*u**3
        return x, y, sheer, u

    def waterline(stern, bow, beam, height):
        for i in range(count):
            x, y, sheer, u = station(math.tau*i/count, stern, bow, beam)
            yield (x, y, height(sheer, u))

    # The lighter lower surface sweeps diagonally up the bow like the
    # second blue stroke in the logo. It is part of the same watertight skin.
    loft(bm, [
        (0, waterline(-.63, .52, .22, lambda h,u: -.32)),
        (0, waterline(-1.22, .98, .59, lambda h,u: -.16)),
        (0, waterline(-2.01, 1.75, .79, lambda h,u: .02)),
        (0, waterline(-2.16, 2.02, .965, lambda h,u: .14 + .045*(1-u)**4 + .165*u**3)),
        (0, waterline(-2.18, 2.04, .983, lambda h,u: .16 + .045*(1-u)**4 + .165*u**3)),
        (0, waterline(-2.25, 2.32, 1.01, lambda h,u: h - .32 - .085*math.sin(math.pi*u) - .08*u**3)),
        (1, waterline(-2.29, 2.43, 1.035, lambda h,u: h - .207 - .03*u**2)),
        (1, waterline(-2.31, 2.51, 1.04, lambda h,u: h - .17 + .13*u**2)),
        (1, waterline(-2.34, 2.54, 1.045, lambda h,u: h - .065 + .04*u**2)),
        (2, waterline(-2.33, 2.53, 1.035, lambda h,u: h - .034 + .018*u**2)),
        (2, waterline(-2.30, 2.50, 1.01, lambda h,u: h)),
        (3, waterline(-2.25, 2.42, .955, lambda h,u: h - .005)),
        (3, waterline(-2.20, 2.35, .90, lambda h,u: h - .065)),
        (4, waterline(-2.09, 2.15, .81, lambda h,u: .635))
    ])
    if any(not edge.is_manifold for edge in bm.edges):
        raise ValueError(f"Unsealed {prefix}Hull")
    palette = ["swell","cobalt","alloy","ink","slate"] if hero else ["slate","paper","alloy","ink","stone"]
    finish(f"{prefix}Hull", bm, palette, root, smooth=True)

    # A continuous smoked-glass windscreen with a slim silver lip.
    bm = bmesh.new()
    def oval(x, y, length, width, z, rake=0):
        steps = 40 if hero else 24
        for i in range(steps):
            a = math.tau*i/steps
            yield (x + length*math.cos(a), y + width*math.sin(a), z - rake*math.cos(a))

    loft(bm, [
        (0, oval(.38, 0, 1.16, .66, .58)),
        (0, oval(.38, 0, 1.16, .66, .69)),
        (1, oval(.35, 0, 1.12, .64, .735, .02)),
        (2, oval(.28, 0, 1.01, .59, .865, .096)),
        (2, oval(.16, 0, .83, .50, 1.015, .085)),
        (1, oval(.16, 0, .86, .53, 1.026, .085)),
        (1, oval(.16, 0, .855, .52, 1.07, .085)),
        (1, oval(.16, 0, .75, .48, 1.093, .085))
    ])
    if hero:
        for side in (-1, 1):
            loft(bm, [
                (0, oval(-1.25, .578*side, .596, .112, .61)),
                (0, oval(-1.25, .578*side, .59, .108, .72, -.035)),
                (1, oval(-1.24, .578*side, .53, .095, .756, -.035)),
                (1, oval(-1.22, .578*side, .46, .065, .78, -.028))
            ])
    finish(f"{prefix}Canopy", bm, ["ink","alloy","glass"], root, smooth=True)

    mast_x = .04
    bm = bmesh.new()
    bm_cyl(bm, (mast_x,0,.61),.043,.014,5.35,16,0)
    bm_beam(bm,(1.98,-.07,1.48),(2.31,0,1.11),.014,0)
    if hero:
        finish("StandingRig", bm, "alloy", root)
        bm = bmesh.new()
        # Three recessed portlights on each side, following the sheer.
        for side in (-1, 1):
            for angle in (1.30, 1.50, 1.70):
                x, y, h, _ = station(angle, -2.29, 2.43, 1.035)
                for radius, depth, mat in ((.089, .039, 0), (.064, .05, 1)):
                    bm_cyl(bm, (x, side*(y + depth) - .065, h-.244),
                           radius, radius, .13, 16, mat, "Y")
        finish("RigPorts", bm, ["ice","ink"], root)
        bm = bmesh.new()
    # Companionway and inset skylight. The cockpit stays clear.
    bm_box(bm,(-.717,0,.859),(.109,.47,.371),1,.025)
    bm_box(bm,(-.778,0,.91),(.018,.35,.133),3 if hero else 0)
    bm_box(bm,(-.318,0,1.161),(.405,.535,.043),1,.019)
    for side in (-1,1):
        # Low guard rails tracing the sheer with an open boarding gate aft.
        last = None
        for index, angle in enumerate((.51,.8,1.14,1.56,1.99,2.37,2.7,3.05)):
            x, y, h, _ = station(angle, -2.28, 2.49, .982)
            y *= side
            rail = (x,y,h + (.198 if index in (0,1,6,7) else .158))
            bm_beam(bm,(x,y,h-.043),rail,.024,0)
            if last:
                bm_beam(bm,last,rail,.017,0)
            else:
                bm_beam(bm,rail,(x,side*.295,rail[2]),.024,0)
                bm_beam(bm,(x,side*.295,rail[2]),(x,side*.295,h),.025,0)
                bm_ico(bm,rail,.038,1,mat_index=4 if hero else 0)
            last = rail
        # Two shrouds support the mast without crossing the white sail faces.
        tip = (.04,side*.31,3.18)
        bm_beam(bm,(mast_x,0,3.13),tip,.021,0)
        bm_beam(bm,(mast_x,0,5.35),tip,.009,0)
        bm_beam(bm,tip,(.08,side*.777,.722),.012,0)
        bm_beam(bm,(-.38,side*.494,.787),(-.43,side*.338,1.075),.042,0)
        bm_beam(bm,(.41,side*.61,.757),(.27,side*.49,1.011),.036,0)

    if hero:
        # Teak sole, twin drum winches and a raked, stepped swim platform.
        for i in range(-4,5):
            bm_box(bm,(-1.46,i*.101,.638),(1.32,.093,.013),2)
        for side in (-1,1):
            for x in (-1.86,-.87):
                bm_cyl(bm,(x,side*.72,.681),.068,.053,.095,12,1)
                bm_cyl(bm,(x,side*.72,.776),.074,.074,.032,12,0)
        bm_prism(bm,[(-2.20,.235),(-2.30,.597),(-2.348,.597),(-2.269,.235)],-.475,.475,1)
        for i in range(3):
            bm_box(bm,(-2.292-i*.026,0,.283+i*.105),(.104,.754,.036),2,.009)
        bm_box(bm,(-2.364,0,.6),(.038,.96,.026),4)
        bm_box(bm,(-2.289,0,.214),(.303,1.16,.064),0,.021)
        bm_box(bm,(-2.378,0,.253),(.103,1.039,.016),2)
    finish(f"{prefix}Rig",bm,["alloy","ink","teak","warm","ice"],root)
    if not hero:
        empty("SmallMasthead", (mast_x, 0, 5.96), root)

    # The original boom and sails stay on the boat throughout the refit.
    gooseneck = (mast_x, 0, 1.45)
    boom = empty(f"{prefix}Boom", gooseneck, root)
    on_boom = tuple(-c for c in gooseneck)
    bm = bmesh.new()
    bm_beam(bm, (0, 0, 0), (-2.31, .17, -.31), .036, 0)
    finish(f"{prefix}BoomSpar", bm, "alloy", boom)

    def curve(a,b,c,d,v):
        t = 1-v
        return t**3*a + 3*v*t*t*b + 3*v*v*t*c + v**3*d

    def main(u, v):
        # Concave trailing edge, a raised tack and the short sail's lower head.
        chord = curve(2.24, .95, .26, .022, v)
        x = mast_x - .031 - u*chord - .099*math.sin(math.pi*v)
        y = (.17*u + (.18 + .29*math.sin(math.pi*v))*math.sin(math.pi*u))*(1-v)**.8
        # Fan a few shallow folds from the clew, fading into taut cloth.
        if hero:
            y += .038*math.sin(19*(1-u)/(1+4*v))*u*(1-v)**5
        z = 1.52 + 3.89*v - (.29*u + .05*u*u)*(1-v)
        return (x, y, z)

    def jib(u, v):
        # Broad, convex leading edge. The central slot and the contrast in
        # draft keep both sails legible even from the low stern camera.
        inner = mast_x + .014 + .16*math.sin(math.pi*v) + .034*(1-v)
        outer = curve(1.98, 2.59, 1.94, mast_x+.036, v)
        x = inner + (outer-inner)*u
        fullness = (.37 + .43*math.sin(math.pi*v))*(1-v)**.66
        y = -(.07*u*(1-v) + fullness*math.sin(math.pi*u) + .25*u*math.sin(math.pi*v))
        if hero:
            y -= .052*math.sin(22*u/(1+4*v))*(1-u)*(1-v)**5
            y -= .038*math.sin(15*u)*v**4*(1-v)
        foot = curve(1.25, 1.6, 1.91, 1.46, u)
        z = foot + (5.96-foot)*v
        return (x, y, z)

    rows, cols = (36,30) if hero else (16,10)
    sails = [("Mainsail",main,boom,on_boom),("Jib",jib,root,None)]
    for name, fn, holder, offset in sails:
        bm = bmesh.new()
        grid = bm_grid_surface(bm,fn,rows,cols)
        # Preserve cloth coordinates through triangulation and Draco. The
        # wind shader uses them to pin both ends and follow the sewn panels.
        uv = bm.loops.layers.uv.new("Cloth")
        for r, row in enumerate(grid):
            for c, vertex in enumerate(row):
                for loop in vertex.link_loops:
                    loop[uv].uv = (c/cols, r/rows)
        sail = finish(f"{prefix}{name}",bm,"sail",holder,
                      smooth=True,location=offset)
        solidify(sail,.013)
    return mast_x


def build_sailboat():
    reset_scene()
    root = empty("Sailboat")
    mast_x = sloop(root)
    empty("BoatTop", (mast_x, 0, 6.1), root)
    export(root, "sailboat.glb")
    preview("sailboat.png", (0, 0, 2.6), 16, 0.2, -0.5)


def hull_loft(name, profile, key, parent, ring=10, deck_key=None):
    """A closed lofted hull from (x, half beam, sheer, keel) stations; optional deck material."""
    bm = bmesh.new()
    sections = []
    for x, w, top, bottom in profile:
        pts = []
        for k in range(ring + 1):
            a = math.pi * k / ring
            dz = math.sin(a) ** 0.85
            pts.append(bm.verts.new((x, math.cos(a) * w * (1 - 0.18 * dz * dz), top - (top - bottom) * dz)))
        sections.append(pts)
    for i in range(len(sections) - 1):
        a, b = sections[i], sections[i + 1]
        for k in range(ring):
            bm.faces.new((a[k], b[k], b[k + 1], a[k + 1]))
    bm.faces.new(list(reversed(sections[0])))
    bm.faces.new(sections[-1])
    deck = bm.faces.new([sec[0] for sec in sections] + [sec[ring] for sec in reversed(sections)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    keys = [key]
    if deck_key:
        deck.material_index = 1
        keys.append(deck_key)
    return finish(name, bm, keys, parent, smooth=True)


def build_boats():
    """Harbour neighbours: a small grey sloop, a fishing boat and a rowing dinghy (never cobalt)."""
    reset_scene()
    root = empty("Boats")

    small = empty("SmallSloop", (0, 0, 0), root)
    sloop(small, "Small")
    small.scale = (0.72, 0.72, 0.72)

    fishing = empty("FishingBoat", (0, 0, 0), root)
    hull_loft(
        "FishingHull",
        [(-1.9, 0.72, 0.7, 0.0), (-1.5, 0.86, 0.68, -0.3), (-0.5, 0.95, 0.7, -0.45), (0.6, 0.9, 0.78, -0.42), (1.5, 0.6, 0.92, -0.28), (2.05, 0.12, 1.08, 0.05), (2.2, 0.02, 1.12, 0.3)],
        "paper",
        fishing,
        deck_key="wood",
    )
    bm = bmesh.new()
    # wheelhouse, roof, windows
    bm_box(bm, (0.35, 0, 1.25), (1.0, 1.0, 1.0), 0, 0.04)
    bm_box(bm, (0.35, 0, 1.8), (1.2, 1.15, 0.1), 1, 0.02)
    for side in (-1, 1):
        bm_box(bm, (0.45, side * 0.505, 1.4), (0.6, 0.02, 0.3), 2)
    bm_box(bm, (0.86, 0, 1.4), (0.02, 0.7, 0.3), 2)
    # gunwale stripe, mast, boom, net drum, crates
    for side in (-1, 1):
        bm_beam(bm, (-1.85, side * 0.74, 0.62), (0.6, side * 0.92, 0.7), 0.1, 2)
        bm_beam(bm, (0.6, side * 0.92, 0.7), (1.95, side * 0.18, 1.0), 0.1, 2)
    bm_cyl(bm, (-0.5, 0, 0.7), 0.05, 0.04, 2.6, 6, 2)
    bm_beam(bm, (-0.5, 0, 2.9), (-1.8, 0, 1.0), 0.03, 2)
    bm_beam(bm, (-0.5, 0, 1.6), (-1.5, 0, 1.55), 0.06, 2)
    bm_cyl(bm, (-1.2, -0.45, 0.85), 0.24, 0.24, 0.9, 10, 3, "Y")
    bm_box(bm, (-1.45, 0.35, 0.9), (0.45, 0.4, 0.35), 4, 0.03)
    for side in (-1,1):
        bm_box(bm,(.43,side*.534,1.4),(.53,.04,.26),5)
        bm_box(bm,(.47,side*.559,1.4),(.04,.026,.32),2)
        for i in range(3):
            bm_ico(bm,(-1.53+.43*i,side*.91,.48),.145,2,(1,.54,1.46),mat_index=3)
    bm_cyl(bm,(.5,.25,1.85),.038,.028,.87,8,2)
    bm_cyl(bm,(.5,.25,2.72),.049,.049,.068,8,5)
    finish("FishingDeck", bm, ["cream","roof","ink","sandDark","wood","warm"], fishing)
    empty("FishingTop", (-0.5, 0, 3.3), fishing)

    dinghy = empty("Dinghy", (0, 0, 0), root)
    hull_loft(
        "DinghyHull",
        [(-0.9, 0.42, 0.32, 0.02), (-0.6, 0.52, 0.3, -0.12), (0.0, 0.56, 0.32, -0.18), (0.6, 0.42, 0.38, -0.12), (1.0, 0.04, 0.5, 0.05)],
        "wood",
        dinghy,
        ring=8,
        deck_key="woodDark",
    )
    bm = bmesh.new()
    for x in (-0.55, 0.25):
        bm_box(bm, (x, 0, 0.34), (0.2, 0.92, 0.05), 0)
    for side in (-1, 1):
        bm_beam(bm, (-0.6, side * 0.3, 0.42), (-0.1, side * 1.15, 0.12), 0.04, 1)
        bm_box(bm, (-0.05, side * 1.2, 0.1), (0.14, 0.05, 0.03), 1)
    for side in (-1,1):
        bm_beam(bm,(-.9,side*.42,.32),(.23,side*.56,.35),.04,1)
        bm_beam(bm,(.23,side*.56,.35),(1,side*.04,.5),.04,1)
    finish("DinghyFittings", bm, ["wood", "woodDark"], dinghy)

    small.location = (-6, 0, 0)
    dinghy.location = (4, 0, 0)
    preview("boats.png", (-1, 0, 1.4), 16, 0.2, -0.35)
    small.location = (0, 0, 0)
    dinghy.location = (0, 0, 0)
    export(root, "boats.glb")


# ------------------------------------------------------------------ #
# Buoy                                                                #
# ------------------------------------------------------------------ #


def build_buoy():
    reset_scene()
    root = empty("Buoy")
    # A working channel marker: ballast drum, rubber fender, open truss,
    # maintenance rail, and a caged signal with a shaped optical lens.
    bm = bmesh.new()
    for z,r0,r1,h,mat in ((-.35,.41,.64,.39,0),(.04,.64,.66,.09,1),
                           (.13,.66,.54,.12,2),(.25,.55,.55,.04,0),
                           (.29,.34,.26,.16,2),(.45,.27,.25,.26,3),
                           (.71,.27,.27,.04,1),(1.19,.24,.24,.06,1),
                           (1.25,.145,.145,.22,4),(1.47,.19,.11,.09,0),
                           (1.56,.04,.024,.19,1)):
        bm_cyl(bm,(0,0,z),r0,r1,h,22,mat)
    def pt(a,r,z):
        return (math.sin(a)*r,math.cos(a)*r,z)
    for i in range(8):
        a,b = math.pi*i/4,math.pi*(i+1)/4
        bm_beam(bm,pt(a,.47,.29),pt(a,.47,.46),.024,1)
        bm_beam(bm,pt(a,.47,.46),pt(b,.47,.46),.022,1)
        if i%2==0:
            bm_beam(bm,pt(a,.234,.71),pt(a,.166,1.21),.049,0)
            bm_beam(bm,pt(a,.234,.71),pt(a+math.pi/2,.166,1.21),.027,0)
            bm_beam(bm,pt(a,.15,1.24),pt(a,.15,1.49),.02,1)
    finish("BuoyBody",bm,["alloy","ink","cream","band","glow"],root)
    empty("BuoyTop", (0, 0, 1.85), root)
    export(root, "buoy.glb")
    preview("buoy.png", (0, 0, 0.8), 6, 0.2)


# ------------------------------------------------------------------ #
# Lighthouse                                                          #
# ------------------------------------------------------------------ #


def build_lighthouse():
    reset_scene()
    rng = random.Random(4)
    root = empty("Lighthouse")
    heightfield(
        "LighthouseIslet",
        (11, 8),
        (14, 10),
        [(0, 0.4, 3.2, 2.4, 1.4), (2.6, -0.8, 2.0, 1.4, 0.7), (-2.4, 0.2, 1.8, 1.6, 0.6)],
        rng,
        colours=("sand", "sage", "rock", "sageDark"),
        parent=root,
    )
    # A turned stone shaft with a stepped foundation and two flush navy bands.
    # Separate rings retain crisp edges without smoothing across the cornices.
    bm = bmesh.new()
    def tier(z0, z1, r0, r1, mat=0):
        bm_cyl(bm,(0,.3,z0),r0,r1,z1-z0,40,mat)

    tier(.57,1.34,1.49,1.43,2)
    tier(1.34,1.48,1.46,1.46,3)
    tier(1.48,1.6,1.21,1.09,2)
    tier(1.6,1.77,1.09,1.09,1)
    def radius(z):
        return 1.02 - .43*(z-1.77)/4.57
    levels = [1.77,2.55,3.16,4.42,5.02,6.34]
    for i, (low, high) in enumerate(zip(levels,levels[1:])):
        tier(low,high,radius(low),radius(high),i%2)
    tier(6.34,6.48,.61,.7,1)
    tier(6.48,6.73,.67,1.01,0)
    tier(6.73,6.82,1.06,1.06,1)
    tier(6.82,6.855,1.065,1.065,3)
    tier(6.855,6.92,1.08,1.08,1)
    # Lantern glazing, lens cowl, copper roof and finial.
    tier(6.92,7.075,.66,.66,1)
    tier(7.075,7.84,.53,.53,4)
    tier(7.84,7.94,.76,.76,1)
    tier(7.94,7.99,.8,.8,3)
    tier(7.99,8.13,.83,.64,1)
    tier(8.13,8.36,.64,.34,5)
    tier(8.36,8.42,.36,.36,3)
    tier(8.42,8.55,.29,.13,1)
    tier(8.55,8.93,.05,.029,3)
    bm_ico(bm,(0,.3,8.95),.064,2,mat_index=4)
    finish("Tower",bm,["white","ink","stone","brass","glow","slate"],root)

    bm = bmesh.new()
    def point(r,z,a):
        return (r*math.cos(a),.3+r*math.sin(a),z)
    for i in range(20):
        a,b = math.tau*i/20, math.tau*(i+1)/20
        bm_beam(bm,point(.997,6.91,a),point(.997,7.31,a),.028,0)
        for z in (7.1,7.31):
            bm_beam(bm,point(.997,z,a),point(.997,z,b),.029,0)
        if i%2 == 0:
            bm_beam(bm,point(.59,7.055,a),point(.59,7.85,a),.052,0)
            bm_beam(bm,point(.62,6.24,a),point(.95,6.74,a),.065,0)
            bm_beam(bm,point(.78,8,a),point(.26,8.38,a),.023,1)
    # Recessed, staggered slit windows visible as the camera rounds the island.
    for level, z in enumerate((2.11,3.73,5.65)):
        for i in range(4):
            a = math.pi*.5*i - .38 + level*.37
            for offset, width, height, mat in ((-.055,.22,.48,0),(.014,.12,.33,2)):
                bm_beam(bm,point(radius(z-height/2)+offset,z-height/2,a),
                        point(radius(z+height/2)+offset,z+height/2,a),width,mat)
    # Stone portal facing the approaching boat.
    bm_box(bm,(-.16,-.69,2.02),(.47,.19,.75),0,.04)
    bm_box(bm,(-.16,-.795,2.2),(.26,.034,.12),2)
    bm_box(bm,(-.16,-.785,2.43),(.59,.35,.067),1)
    finish("Gallery",bm,["ink","brass","warm"],root)

    # Fractured breakwater, landing and a procession of low guide lights.
    bm = bmesh.new()
    for i in range(42):
        a = math.tau*i/42
        x,y = 3.67*math.cos(a),2.53*math.sin(a)
        r = rng.uniform(.32,.81)
        bm_ico(bm,(x,y,.015),r,1,(1.23,1,rng.uniform(.8,1.25)),.24,rng,i%3,floor=-.3)
    for i in range(10):
        x,y = -2.22+i*.205,-2.82+i*.158
        z = .48+i*.117
        bm_box(bm,(x,y,z/2),(.78,.53,z),2)
        if i%3==0:
            for side in (-1,1):
                bx,by=x+side*.235,y-side*.264
                bm_cyl(bm,(bx,by,z),.047,.04,.21,8,1)
                bm_ico(bm,(bx,by,z+.23),.054,1,mat_index=3)
    bm_box(bm,(-3,-2.9,.4),(2.3,.8,.16),1)
    for x in (-4.04,-3.17,-2.38):
        for y in (-3.21,-2.59):
            bm_cyl(bm,(x,y,-.32),.076,.076,.95,8,1)
    finish("Breakwater",bm,["rock","rockDark","stoneDark","warm"],root)
    # keeper's cottage
    bm = bmesh.new()
    house(bm, (2.5, 0.2, 0.75), 1.9, 1.3, 1.0, rng)
    tree(bm, (-2.6, 0.6, 0.7), 1.6, rng, "pine", 4, 5, 6)
    tree(bm, (-3.3, 1.2, 0.5), 1.2, rng, "round", 4, 5, 6)
    finish("Cottage", bm, ["paper", "roof", "glass", "woodDark", "woodDark", "sage", "sageDark"], root)
    empty("LighthouseLamp", (0, 0.3, 7.45), root)
    export(root, "lighthouse.glb")
    preview("lighthouse.png", (0, 0, 4.2), 24, 0.18)


# ------------------------------------------------------------------ #
# Dock, workshop and crane                                            #
# ------------------------------------------------------------------ #


def build_boatyard(root):
    """A second boat on stocks behind the jetty and a workbench on the quay."""
    # Timbers, inclined shores and a keel bed, kept clear of the arriving sloop.
    slip = empty("RepairSlip", (-5.5, 3.65, .9), root)
    bm = bmesh.new()
    for i in range(23):
        bm_box(bm, (-3.4 + i*.31, 0, -.11), (.297, 3.52, .22), i%2)
    for x in (-3.22, -.9, 1.2, 3.2):
        for side in (-1,1):
            bm_cyl(bm, (x, 1.53*side, -1.95), .145, .145, 2.17, 10, 1)
    for x in (-1.35,1.12):
        bm_box(bm, (x,0,.14), (.23,2.22,.26), 2)
        for side in (-1,1):
            bm_beam(bm, (x,side,.24), (x,side*.56,1.05), .135, 2)
            bm_beam(bm, (x,side*.22,.25), (x,side*.69,.86), .097, 1)
    bm_box(bm, (0,0,.38), (3.55,.21,.28), 1)
    finish("SlipTimbers", bm, ["wood","woodDark","teak"], slip)
    hull_loft("RefitHull", [
        (-2.51,.53,1.5,1),(-1.45,.82,1.45,.68),(0,.96,1.48,.5),
        (1.22,.75,1.63,.72),(2.4,.17,1.94,1.38),(2.68,.025,2.05,1.92)
    ], "cream", slip, deck_key="teak")
    bm = bmesh.new()
    bm_box(bm, (.13,0,1.67), (1.82,1.1,.4), 0, .06)
    bm_box(bm, (.1,0,1.92), (1.94,1.22,.1), 1, .03)
    for side in (-1,1):
        for x in (-.38,.18,.74):
            bm_box(bm, (x,.56*side,1.71), (.38,.04,.19), 2)
        for a,b in zip([(-2.5,.53,1.5),(-1.45,.82,1.45),(0,.96,1.48),(1.22,.75,1.63),(2.4,.17,1.94)],
                       [(-1.45,.82,1.45),(0,.96,1.48),(1.22,.75,1.63),(2.4,.17,1.94),(2.68,.025,2.05)]):
            bm_beam(bm,(a[0],side*a[1],a[2]),(b[0],side*b[1],b[2]),.064,1)
    # A bare mast, stays, and the ladder up to the deck.
    bm_cyl(bm,(.3,0,1.94),.054,.028,3.45,10,1)
    bm_beam(bm,(-2.4,0,1.51),(.3,0,5.23),.024,1)
    bm_beam(bm,(2.61,0,1.97),(.3,0,5.23),.024,1)
    bm_beam(bm,(-1.8,0,2.28),(.3,0,2.35),.072,1)
    for x in (-1.94,-1.46):
        bm_beam(bm,(x,-1.45,.02),(x,-.66,1.74),.07,1)
    for i in range(6):
        bm_box(bm,(-1.7,-1.38+i*.126,.18+i*.27),(.49,.08,.066),1)
    finish("SlipRig", bm, ["paper","alloy","slate"], slip)

    # Loft bench, bolts of sailcloth and spools.
    bm = bmesh.new()
    for x in (6.57,8.47):
        for y in (2.7,3.13):
            bm_box(bm,(x,y,1.48),(.09,.09,.96),0)
    bm_box(bm,(7.52,2.91,1.99),(2.2,.64,.1),0)
    for i in range(3):
        bm_cyl(bm,(7.58,2.78+.22*(i%2),2.15+.19*(i//2)),.11,.11,1.04,12,1+i%2,"X")
    for i in range(3):
        bm_cyl(bm,(8.9+i*.255,3.03,1),.116,.116,1.1+i*.27,12,1+i%2)
    finish("SailLoft",bm,["teak","ice","paper"],root)


def build_refit_fx(root):
    """Animated at the berth. Tool origins are the hammer grip and spanner jaw."""
    fx = empty("RefitFX", parent=root)
    bm = bmesh.new()
    # Oak grip, iron collar and a polished face on the inside of the swing.
    bm_cyl(bm,(0,0,-.15),.081,.058,1.25,12,0)
    bm_cyl(bm,(0,0,-.17),.098,.09,.40,12,1)
    for z in (-.14,.19,.82):
        bm_cyl(bm,(0,0,z),.096,.096,.05,12,2)
    bm_box(bm,(.018,0,1.065),(.43,.29,.315),3,.035)
    bm_cyl(bm,(.19,0,1.065),.108,.13,.15,12,1,"X")
    bm_cyl(bm,(.32,0,1.065),.172,.159,.102,12,3,"X")
    bm_prism(bm,[(-.18,.99),(-.43,1.035),(-.57,.99),(-.46,1.12),
                 (-.29,1.213),(-.18,1.216)],-.094,.094,3)
    bm_cyl(bm,(0,-.16,1.065),.054,.054,.32,12,1,"Y")
    finish("YardHammer",bm,["teak","slate","brass","alloy"],fx)

    # Turn the spanner around its open end. The handle has a recessed channel.
    bm = bmesh.new()
    bm_box(bm,(0,0,.76),(.178,.105,1.17),0,.032)
    bm_box(bm,(0,0,.755),(.092,.111,.84),1,.021)
    bm_cyl(bm,(0,-.07,1.365),.16,.16,.14,16,0,"Y")
    bm_cyl(bm,(0,-.076,1.365),.087,.087,.152,8,1,"Y")
    bm_prism(bm,[(-.1,.31),(-.26,.18),(-.30,.015),(-.255,-.126),
                 (-.179,-.19),(-.15,.046),(0,.128),(.15,.046),
                 (.179,-.19),(.255,-.126),(.30,.015),(.26,.18),(.1,.31)],
             -.086,.086,0)
    finish("YardSpanner",bm,["alloy","slate"],fx)
    # One small billow, reused on both sides and lit by the harbor lights.
    metaball_cloud("YardMist", [
        (-.68,.0,-.05,.64),(-.16,.08,.14,.94),(.43,.0,.04,.66),
        (.75,-.07,-.04,.44),(.1,-.27,-.1,.68)],fx,resolution=.087)


def build_dock():
    reset_scene()
    rng = random.Random(9)
    root = empty("Dock")
    quay_top = 1.0
    # Quay: paved top, masonry front in two courses.
    bm = bmesh.new()
    bm_box(bm, (9, 7.5, quay_top / 2 - 0.5), (18, 11, quay_top + 1.0), 0)
    finish("QuayBlock", bm, "stone", root)
    bm = bmesh.new()
    x = 0.0
    row = 0
    for zc in (0.72, 0.2):
        x = -0.02 if row == 0 else 0.55
        first = True
        while x < 18:
            w = rng.uniform(0.9, 1.5)
            if first and row == 1:
                w = 0.55
            w = min(w, 18.02 - x)
            bm_box(bm, (x + w / 2, 1.97, zc), (w - 0.06, 0.08, 0.48), 0 if rng.random() > 0.35 else 1, 0.03)
            x += w
            first = False
        row += 1
    finish("QuayStones", bm, ["stone", "stoneDark"], root)

    # Wooden jetty on pilings, reaching out to the left.
    bm = bmesh.new()
    deck_z = 0.86
    x = -8.0
    i = 0
    while x < 0.05:
        bm_box(bm, (x + 0.13, 1.15, deck_z), (0.24, 1.7, 0.08), 0 if i % 3 else 1)
        x += 0.28
        i += 1
    for px in (-7.8, -6.2, -4.6, -3.0, -1.4):
        for py in (0.4, 1.9):
            bm_cyl(bm, (px, py, -1.2), 0.13, 0.13, 2.25, 8, 2)
    bm_beam(bm, (-8.0, 0.32, deck_z - 0.12), (0.0, 0.32, deck_z - 0.12), 0.14, 2)
    bm_beam(bm, (-8.0, 1.98, deck_z - 0.12), (0.0, 1.98, deck_z - 0.12), 0.14, 2)
    # bollards and fenders on the jetty edge
    for bx in (-6.9, -2.2):
        bm_cyl(bm, (bx, 0.48, deck_z + 0.04), 0.1, 0.1, 0.26, 8, 3)
        bm_cyl(bm, (bx, 0.48, deck_z + 0.3), 0.14, 0.14, 0.06, 8, 3)
    for fx in (-5.4, -3.8, -2.6):
        bm_box(bm, (fx, 0.24, deck_z - 0.35), (0.22, 0.12, 0.62), 3, 0.04)
    finish("Jetty", bm, ["wood", "woodDark", "woodDark", "ink"], root)

    # Workshop: walls, gable roof, big front windows (separate so code can light them), door.
    wx0, wx1, wy0, wy1 = 4.2, 10.6, 3.4, 8.0
    wh = 3.1
    bm = bmesh.new()
    bm_box(bm, ((wx0 + wx1) / 2, (wy0 + wy1) / 2, quay_top + wh / 2), (wx1 - wx0, wy1 - wy0, wh), 0, 0.03)
    # timber framing on the front
    for fx in (wx0 + 0.08, wx0 + 2.18, wx0 + 4.42, wx1 - 0.08):
        bm_box(bm, (fx, wy0 - 0.03, quay_top + wh / 2), (0.14, 0.08, wh), 2)
    bm_box(bm, ((wx0 + wx1) / 2, wy0 - 0.03, quay_top + wh - 0.07), (wx1 - wx0, 0.08, 0.14), 2)
    # door
    bm_box(bm, (wx1 - 0.95, wy0 - 0.05, quay_top + 1.05), (1.3, 0.08, 2.1), 3)
    bm_box(bm, (wx1 - 0.95, wy0 - 0.07, quay_top + 1.05), (0.06, 0.06, 2.1), 2)
    # chimney
    bm_box(bm, (wx0 + 1.2, (wy0 + wy1) / 2 + 0.6, quay_top + wh + 2.2), (0.45, 0.45, 1.6), 4)
    finish("Workshop", bm, ["paper", "roof", "woodDark", "glass", "stoneDark"], root)
    # Gable roof, ridge along X so the long front wall and its windows face the water.
    over = 0.3
    ridge = quay_top + wh + 1.9
    bm = bmesh.new()
    xa, xb = wx0 - over, wx1 + over
    ya, yb = wy0 - over * 1.6, wy1 + over
    ym = (wy0 + wy1) / 2
    zl = quay_top + wh - 0.25
    pts = [(ya, zl), (ym, ridge), (yb, zl)]
    left = [bm.verts.new((xa, y, z)) for y, z in pts]
    right = [bm.verts.new((xb, y, z)) for y, z in pts]
    bm.faces.new((left[0], right[0], right[1], left[1]))
    bm.faces.new((left[1], right[1], right[2], left[2]))
    bm.faces.new((left[2], right[2], right[0], left[0]))
    bm.faces.new((left[0], left[1], left[2]))
    bm.faces.new((right[0], right[2], right[1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    finish("WorkshopRoof", bm, "roof", root)
    # Ribs, glazed roof lights, lintels and vent stacks catch the rim light
    # even when the windows have not yet come on.
    bm = bmesh.new()
    for i in range(13):
        x = xa+(xb-xa)*i/12
        bm_beam(bm,(x,ya,zl+.03),(x,ym,ridge+.03),.038,0)
        bm_beam(bm,(x,ym,ridge+.03),(x,yb,zl+.03),.038,0)
    bm_beam(bm,(xa,ym,ridge+.045),(xb,ym,ridge+.045),.12,0)
    bm_beam(bm,(xa,ya,zl),(xb,ya,zl),.085,0)
    for i in (2,3,6,7):
        x = xa+(xb-xa)*i/12
        v = bm_box(bm,(0,0,0),((xb-xa)/12-.08,1.06,.04),1)
        bmesh.ops.transform(bm,matrix=Matrix.Translation((x+(xb-xa)/24,(ya+ym)/2,(zl+ridge)/2+.065))
                            @ Matrix.Rotation(math.atan2(ridge-zl,ym-ya),4,"X"),verts=v)
    for x in (wx0+1.1,wx0+3.3):
        for z in (quay_top+1,quay_top+2.51):
            bm_box(bm,(x,wy0-.13,z),(1.77,.23,.1),0)
        for dx in (-.79,.79):
            bm_box(bm,(x+dx,wy0-.114,quay_top+1.75),(.1,.11,1.55),0)
    for x in (wx0+.22,wx1-.18):
        bm_box(bm,(x,wy0-.22,quay_top+2.48),(.2,.22,.22),2)
        bm_cyl(bm,(x,wy0-.22,quay_top+2.59),.23,.105,.14,12,0)
    for x in (wx0+.92,wx1-1.12):
        bm_cyl(bm,(x,ym+.48,ridge-.55),.116,.136,1.19,10,0)
        bm_cyl(bm,(x,ym+.48,ridge+.64),.21,.12,.105,10,0)
    # Quay ladder and cast-iron cleats.
    for x in (1.95,2.46):
        bm_beam(bm,(x,1.78,-.4),(x,1.78,1.38),.065,0)
        bm_beam(bm,(x,1.78,1.38),(x,2.24,1.38),.065,0)
        bm_beam(bm,(x,2.24,1.38),(x,2.24,.98),.065,0)
    for i in range(6):
        bm_beam(bm,(1.95,1.78,.24*i),(2.46,1.78,.24*i),.066,0)
    for x in (.57,3.6,6.9,9.9,12.9,16.5):
        bm_cyl(bm,(x,2.23,quay_top),.132,.11,.24,10,0)
        bm_cyl(bm,(x,2.23,quay_top+.24),.15,.15,.068,10,3)
        bm_box(bm,(x,1.89,.61),(.24,.105,.7),0,.03)
    finish("Quayside",bm,["alloy","glass","warm","brass"],root)
    # Gable-end walls under the roof.
    bm = bmesh.new()
    for gx in (wx0, wx1):
        tri = [bm.verts.new((gx, y, z)) for y, z in ((wy0, quay_top + wh - 0.01), (wy1, quay_top + wh - 0.01), (ym, ridge - 0.14))]
        bm.faces.new(tri)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    for f in bm.faces:
        if (f.normal.x > 0) != (f.calc_center_median().x > (wx0 + wx1) / 2):
            f.normal_flip()
    finish("WorkshopGables", bm, "paper", root)
    for i in range(2):
        bm = bmesh.new()
        cx = wx0 + 1.1 + i * 2.2
        bm_box(bm, (0, 0, 0), (1.5, 0.08, 1.35), 0)
        bm_box(bm, (0, -0.03, 0), (0.06, 0.06, 1.35), 1)
        bm_box(bm, (0, -0.03, 0), (1.5, 0.06, 0.06), 1)
        finish(f"WorkshopWindow_{i}", bm, ["glass", "woodDark"], root, location=(cx, wy0 - 0.04, quay_top + 1.75))
    empty("WorkshopFocus", ((wx0 + wx1) / 2 - 1.0, wy0 - 0.1, quay_top + 1.9), root)

    # A second, smaller boat shed and the harbour master's hut.
    bm = bmesh.new()
    house(bm, (13.6, 5.2, quay_top), 3.2, 2.6, 2.2, rng, 0, 1, 2, 3)
    house(bm, (16.4, 4.4, quay_top), 1.8, 1.6, 1.5, rng, 0, 4, 2, 3)
    finish("Sheds", bm, ["paper", "roofAlt", "glass", "woodDark", "sandDark"], root)

    # Quay clutter: crates, barrels, bollards, a lamp post, coiled rope.
    bm = bmesh.new()
    for cx, cy, cz, s in ((2.9, 5.9, 0, 0.8), (3.6, 6.1, 0, 0.7), (3.2, 6.0, 0.8, 0.62), (12.0, 2.9, 0, 0.7)):
        bm_box(bm, (cx, cy, quay_top + cz + s / 2), (s, s, s), 0, 0.04)
    for bx, by in ((11.2, 3.0), (11.7, 2.7), (11.45, 3.4)):
        bm_cyl(bm, (bx, by, quay_top), 0.3, 0.3, 0.75, 10, 1)
        bm_cyl(bm, (bx, by, quay_top + 0.22), 0.315, 0.315, 0.06, 10, 2)
        bm_cyl(bm, (bx, by, quay_top + 0.5), 0.315, 0.315, 0.06, 10, 2)
    for bx in (6.0, 9.5, 14.8, 17.2):
        bm_cyl(bm, (bx, 2.35, quay_top), 0.13, 0.11, 0.38, 8, 2)
        bm_cyl(bm, (bx, 2.35, quay_top + 0.36), 0.17, 0.17, 0.07, 8, 2)
    bm_cyl(bm, (3.2, 2.6, quay_top), 0.07, 0.05, 3.0, 6, 2)
    bm_box(bm, (3.2, 2.6, quay_top + 3.05), (0.3, 0.3, 0.14), 2)
    finish("QuayProps", bm, ["wood", "woodDark", "ink"], root)
    bm = bmesh.new()
    bm_ico(bm, (3.2, 2.6, quay_top + 2.86), 0.15, 1, mat_index=0)
    finish("QuayLamp", bm, "glow", root, smooth=True)

    # Crane: lattice tower on the quay corner, a slewing jib, trolley, hook and a clear berth.
    cx, cy = 1.3, 3.3
    tower_h = 7.4
    s = 0.42
    bm = bmesh.new()
    legs = [(cx - s, cy - s), (cx + s, cy - s), (cx + s, cy + s), (cx - s, cy + s)]
    bm_box(bm, (cx, cy, quay_top + 0.15), (1.4, 1.4, 0.3), 1, 0.03)
    for lx, ly in legs:
        bm_beam(bm, (lx, ly, quay_top + 0.3), (lx, ly, quay_top + tower_h), 0.09, 0)
    seg = 7
    for k in range(seg):
        z0 = quay_top + 0.3 + (tower_h - 0.3) * k / seg
        z1 = quay_top + 0.3 + (tower_h - 0.3) * (k + 1) / seg
        for i in range(4):
            a = legs[i]
            b = legs[(i + 1) % 4]
            if k % 2:
                bm_beam(bm, (a[0], a[1], z0), (b[0], b[1], z1), 0.04, 1)
            else:
                bm_beam(bm, (b[0], b[1], z0), (a[0], a[1], z1), 0.04, 1)
            bm_beam(bm, (a[0], a[1], z1), (b[0], b[1], z1), 0.04, 1)
    # Runner ladder inside the lattice.
    for x in (cx-.16,cx+.16):
        bm_beam(bm,(x,cy-s-.038,quay_top+.31),(x,cy-s-.038,quay_top+tower_h),.036,0)
    for k in range(22):
        z = quay_top+.39+k*.31
        bm_beam(bm,(cx-.16,cy-s-.038,z),(cx+.16,cy-s-.038,z),.03,0)
    finish("CraneTower", bm, ["alloy", "slate"], root)

    slew = empty("CraneSlew", (cx, cy, quay_top + tower_h), root)
    bm = bmesh.new()
    # turntable + cab
    bm_cyl(bm, (0, 0, 0), 0.6, 0.6, 0.18, 12, 1)
    bm_box(bm, (0.15, -0.55, 0.55), (0.9, 0.7, 0.75), 0, 0.04)
    bm_box(bm, (0.32, -0.91, 0.62), (0.5, 0.04, 0.36), 3)
    # jib lattice along +X, counter-jib along -X
    L = 6.2
    top = 0.95
    bm_beam(bm, (-0.3, -0.25, 0.22), (L, -0.25, 0.22), 0.08, 0)
    bm_beam(bm, (-0.3, 0.25, 0.22), (L, 0.25, 0.22), 0.08, 0)
    bm_beam(bm, (-0.3, 0, top), (L - 0.3, 0, 0.5), 0.07, 0)
    n = 10
    for k in range(n):
        xa = -0.3 + (L + 0.3) * k / n
        xb = -0.3 + (L + 0.3) * (k + 1) / n
        za = top + (0.5 - top) * (xa + 0.3) / L
        for side in (-0.25, 0.25):
            bm_beam(bm, (xa, side, 0.22), (xb, 0, za + (0.5 - top) * (xb - xa) / L), 0.035, 1)
        bm_beam(bm, (xb, -0.25, 0.22), (xb, 0.25, 0.22), 0.035, 1)
    bm_beam(bm, (-0.3, 0, 0.22), (-2.6, 0, 0.22), 0.16, 0)
    bm_box(bm, (-2.3, 0, -0.1), (0.8, 0.7, 0.7), 2, 0.04)  # counterweight
    # apex and ties
    bm_beam(bm, (0, 0, 0.2), (0, 0, 1.75), 0.1, 1)
    bm_beam(bm, (0, 0, 1.75), (L - 0.2, 0, 0.5), 0.025, 1)
    bm_beam(bm, (0, 0, 1.75), (-2.5, 0, 0.3), 0.025, 1)
    finish("CraneJib", bm, ["alloy", "slate", "stoneDark", "glass"], slew)
    # Service platform, counterweight braces, cockpit and navigation lamps
    # are part of the slewing assembly and follow its existing pivot.
    bm = bmesh.new()
    bm_box(bm,(-.57,.74,.24),(2.7,.67,.1),0)
    for x in (-1.88,-1.03,-.18,.74):
        bm_beam(bm,(x,1.04,.29),(x,1.04,.72),.034,0)
    for z in (.51,.72):
        bm_beam(bm,(-1.88,1.04,z),(.74,1.04,z),.034,0)
    for side in (-1,1):
        bm_beam(bm,(-2.63,.34*side,-.42),(-2.63,.34*side,.35),.083,0)
        bm_beam(bm,(-2.63,.34*side,.35),(-.38,.34*side,.24),.075,0)
        bm_beam(bm,(.44,.31*side,.2),(.44,.31*side,.92),.054,0)
    bm_box(bm,(.155,-.56,.944),(1.02,.87,.089),0)
    bm_box(bm,(.618,-.57,.63),(.04,.48,.37),1)
    bm_box(bm,(.142,-.18,.63),(.64,.067,.37),1)
    bm_box(bm,(.155,-.944,.63),(.67,.048,.37),1)
    bm_box(bm,(.155,-.975,.63),(.049,.045,.37),0)
    for x,z in ((0,1.82),(6.15,.32),(-2.55,.42)):
        bm_ico(bm,(x,0,z),.072,2,mat_index=2)
    finish("SlewPlatform",bm,["alloy","warm","ice"],slew)
    trolley = empty("CraneTrolley", (4.0, 0, 0.1), slew)
    bm = bmesh.new()
    bm_box(bm, (0, 0, 0), (0.42, 0.56, 0.16), 0)
    bm_cyl(bm, (0, 0, -0.12), 0.07, 0.07, 0.06, 8, 0)
    finish("CraneTrolleyBody", bm, "ink", trolley)

    hook = empty("CraneHook", (4.0, 0, -2.6), slew)
    bm = bmesh.new()
    bm_box(bm, (0, 0, 0.15), (0.24, 0.14, 0.3), 0, 0.03)
    bm_beam(bm, (0, 0, 0), (0, 0, -0.18), 0.04, 1)
    bm_beam(bm, (0, 0, -0.18), (0.1, 0, -0.26), 0.04, 1)
    bm_cyl(bm,(0,0,.28),.017,.017,2.42,8,0)
    finish("CraneHookBlock", bm, ["ink", "beak"], hook)

    # Park the empty hook above the quay, away from the berth.
    slew.rotation_euler.z = -.30
    build_boatyard(root)
    build_refit_fx(root)
    empty("Berth", (-1.6,-2.65,0),root)
    export(root, "dock.glb")
    preview("dock.png", (4, 2, 2.6), 30, 0.3, -0.25)


# ------------------------------------------------------------------ #
# Terrain: headland, town hill, far ridge, reef, islets               #
# ------------------------------------------------------------------ #


def build_terrain():
    reset_scene()
    rng = random.Random(21)
    root = empty("Terrain")

    head = empty("Headland", (0, 0, 0), root)
    _, h_fn = heightfield(
        "HeadlandGround",
        (26, 14),
        (26, 14),
        [(-3, 1.5, 7, 4.5, 4.2), (4, 0.5, 5, 3.2, 2.4), (-9, -1, 4, 3, 1.6), (9, -2, 3, 2.2, 0.7)],
        rng,
        parent=head,
    )
    bm = bmesh.new()
    for tx, ty, s, k in ((-6, 1.2, 2.0, "pine"), (-4.4, 2.4, 2.4, "pine"), (-2.6, 0.8, 1.8, "round"), (-1, 2.6, 2.2, "pine"), (1.6, 1.4, 1.7, "round"), (3.4, 2.4, 1.9, "pine"), (-8.5, 0.2, 1.5, "round")):
        tree(bm, (tx, ty, h_fn(tx, ty) - 0.05), s, rng, k, 0, 1, 2)
    house(bm, (5.4, -0.6, h_fn(5.4, -0.6) - 0.05), 1.8, 1.4, 1.1, rng, 3, 4, 5, 0)
    finish("HeadlandTrees", bm, ["woodDark", "sage", "sageDark", "paper", "roof", "glass"], head)

    town = empty("TownHill", (0, 0, 0), root)
    _, t_fn = heightfield(
        "TownGround",
        (34, 14),
        (30, 12),
        [(0, 3, 12, 6, 3.6), (-9, 2, 6, 4, 2.4), (10, 4, 7, 5, 4.6)],
        rng,
        edge=0.12,
        parent=town,
    )
    bm = bmesh.new()
    spots = [(-11, -1.5, 1.9, 1.5, 1.3), (-8.4, -0.6, 2.4, 1.8, 1.6), (-5.6, 0.4, 1.7, 1.4, 1.2), (-2.6, 1.2, 2.2, 1.6, 1.5), (0.8, 1.6, 1.8, 1.4, 1.2), (3.6, 2.0, 2.4, 1.7, 1.6), (6.8, 2.4, 2.0, 1.5, 1.3), (-4, -1.0, 1.6, 1.2, 1.0)]
    for hx, hy, w, d, hh in spots:
        house(bm, (hx, hy, t_fn(hx, hy) - 0.1), w, d, hh, rng, 0, 1 if rng.random() > 0.5 else 2, 3, 4)
    for tx, ty, s, k in ((-12.5, 1.5, 2.0, "pine"), (-7, 2.4, 2.3, "pine"), (-1, 3.2, 2.0, "round"), (2.4, 3.8, 2.6, "pine"), (5.4, 4.2, 2.1, "round"), (9, 4.0, 2.8, "pine"), (11.5, 3.0, 2.2, "pine"), (13, 4.8, 2.0, "round")):
        tree(bm, (tx, ty, t_fn(tx, ty) - 0.05), s, rng, k, 5, 6, 7)
    finish("TownHouses", bm, ["paper", "roof", "roofAlt", "glass", "woodDark", "woodDark", "sage", "sageDark"], town)

    heightfield(
        "FarRidge",
        (120, 16),
        (48, 6),
        [(-40, 2, 18, 6, 6.5), (-12, 3, 14, 6, 4.0), (14, 2, 16, 6, 7.5), (42, 2, 18, 6, 5.0)],
        rng,
        noise=0.08,
        edge=0.08,
        colours=("sand", "sand", "sandDark", "sand"),
        parent=root,
    )

    reef = empty("Reef", (0, 0, 0), root)
    bm = bmesh.new()
    for rx, ry, rs in ((0, 0, 1.0), (1.3, 0.4, 0.7), (-1.1, 0.3, 0.6), (0.6, -0.6, 0.45), (2.3, -0.2, 0.4)):
        bm_ico(bm, (rx, ry, -0.15), rs, 2, (1.3, 1.0, 0.75), 0.22, rng, 0, floor=-0.3)
    finish("ReefRocks", bm, "rock", reef)

    for name, size, hh, seed in (("Islet_A", (6, 4), 1.1, 3), ("Islet_B", (4, 3), 0.7, 5)):
        local = random.Random(seed)
        isl = empty(name, (0, 0, 0), root)
        _, i_fn = heightfield(f"{name}_Ground", size, (8, 6), [(0, 0, size[0] / 3, size[1] / 3, hh)], local, parent=isl)
        bm = bmesh.new()
        tree(bm, (0.3, 0.2, i_fn(0.3, 0.2) - 0.05), 1.4, local, "pine", 0, 1, 2)
        if name == "Islet_A":
            tree(bm, (-0.9, 0.4, i_fn(-0.9, 0.4) - 0.05), 1.1, local, "round", 0, 1, 2)
        finish(f"{name}_Trees", bm, ["woodDark", "sage", "sageDark"], isl)

    # Lay the pieces out in a row for the proof render only; code places them by name.
    head.location = (-30, 0, 0)
    town.location = (0, 0, 0)
    bpy.data.objects["FarRidge"].location = (0, 30, 0)
    reef.location = (22, -6, 0)
    bpy.data.objects["Islet_A"].location = (28, -2, 0)
    bpy.data.objects["Islet_B"].location = (34, -2, 0)
    preview("terrain.png", (2, 0, 2), 80, 0.25, -0.1, 45)
    for obj in (head, town, bpy.data.objects["FarRidge"], reef, bpy.data.objects["Islet_A"], bpy.data.objects["Islet_B"]):
        obj.location = (0, 0, 0)
    export(root, "terrain.glb")


# ------------------------------------------------------------------ #
# Props: gull, clouds, rocks, barrel, crate, bollard                 #
# ------------------------------------------------------------------ #


def metaball_cloud(name, blobs, parent, resolution=0.55):
    mb = bpy.data.metaballs.new(f"{name}_mb")
    mb.resolution = resolution
    mb.render_resolution = resolution
    for (x, y, z, r) in blobs:
        el = mb.elements.new()
        el.co = (x, y, z)
        el.radius = r
    obj = bpy.data.objects.new(f"{name}_src", mb)
    link(obj)
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(obj.evaluated_get(deps))
    bpy.data.objects.remove(obj, do_unlink=True)
    mesh.name = f"{name}_mesh"
    # Flatten the underside: painted clouds sit on a level base.
    for v in mesh.vertices:
        if v.co.z < 0:
            v.co.z *= 0.6
    mesh.materials.append(material("cream"))
    for poly in mesh.polygons:
        poly.use_smooth = True
    cloud = bpy.data.objects.new(name, mesh)
    link(cloud, parent)
    dec = cloud.modifiers.new("decimate", "DECIMATE")
    dec.ratio = 0.45
    return cloud


def build_props():
    reset_scene()
    rng = random.Random(33)
    root = empty("Props")

    gull = empty("Gull", (0, 0, 0), root)
    bm = bmesh.new()
    bm_ico(bm, (0, 0, 0), 0.22, 1, (1.9, 0.75, 0.7), 0.0, rng, 0)
    bm_ico(bm, (0.38, 0, 0.08), 0.12, 1, (1.1, 0.9, 0.95), 0.0, rng, 0)
    bm_cyl(bm, (0.48, 0, 0.07), 0.04, 0.0, 0.16, 5, 1, "X")
    bm_prism(bm, [(-0.38, 0.02), (-0.62, 0.08), (-0.62, -0.06)], -0.08, 0.08, 2)
    finish("GullBody", bm, ["cream", "beak", "ink"], gull, smooth=True)
    for side, wing_name in ((-1, "WingR"), (1, "WingL")):
        pivot = empty(wing_name, (0.02, side * 0.12, 0.05), gull)
        bm = bmesh.new()
        pts = [(0.14, 0), (0.1, 0.38), (0.02, 0.78), (-0.18, 0.95), (-0.12, 0.6), (-0.16, 0.0)]
        vs = [bm.verts.new((x, side * y, 0.06 * (y ** 1.5))) for x, y in pts]
        bm.faces.new(vs if side > 0 else vs[::-1])
        tip = [bm.verts.new((x, side * y, 0.06 * (y ** 1.5) + 0.005)) for x, y in ((0.02, 0.78), (-0.18, 0.95), (-0.12, 0.6), (-0.04, 0.66))]
        f = bm.faces.new(tip if side > 0 else tip[::-1])
        f.material_index = 1
        wing = finish(f"{wing_name}Mesh", bm, ["cream", "ink"], pivot)
        solidify(wing, 0.03)

    for i, blobs in enumerate(
        (
            [(0, 0, 0, 1.6), (1.4, 0.1, 0.25, 1.3), (-1.4, 0, 0.1, 1.2), (0.6, 0.2, 0.9, 1.1), (-0.6, -0.1, 0.7, 1.0), (2.5, 0, -0.1, 0.9)],
            [(0, 0, 0, 1.3), (1.1, 0, 0.3, 1.0), (-1.0, 0.1, 0.0, 0.9), (0.3, 0, 0.8, 0.85)],
            [(0, 0, 0, 1.1), (1.2, 0, 0.1, 0.9), (2.2, 0.1, -0.05, 0.7), (-1.0, 0, -0.05, 0.8), (0.5, 0, 0.6, 0.75)],
        )
    ):
        metaball_cloud(f"Cloud_{'ABC'[i]}", blobs, root)

    for name, scale, seed in (("Rock_A", (1.5, 1.1, 0.9), 2), ("Rock_B", (1.1, 0.9, 1.25), 6), ("Rock_C", (2.2, 1.4, 0.7), 8)):
        local = random.Random(seed)
        bm = bmesh.new()
        bm_ico(bm, (0, 0, 0), 1.0, 2, scale, 0.19, local, 0, floor=-0.25)
        bm_ico(bm, (scale[0] * 0.6, 0.2, -0.2), 0.55, 1, (1.2, 1, 0.8), 0.25, local, 0, floor=-0.25)
        for k in range(7):
            a = math.tau*k/7
            bm_ico(bm,(math.cos(a)*scale[0],math.sin(a)*scale[1],-.055),
                   local.uniform(.2,.46),1,(1.22,.79,.84),.25,local,k%2,floor=-.32)
        bm.normal_update()
        for f in bm.faces:
            if f.normal.z > 0.82:
                f.material_index = 1
        finish(name, bm, ["rock", "sageDark"], root)

    for name, height, lean, seed in (("Palm_A", 4.2, 0.9, 41), ("Palm_B", 3.3, -0.6, 43)):
        local = random.Random(seed)
        bm = bmesh.new()
        segs = 7
        pts = []
        for k in range(segs + 1):
            t = k / segs
            pts.append(Vector((lean * t * t, 0.15 * lean * t, height * t)))
        for k in range(segs):
            r0 = 0.2 - 0.09 * k / segs
            v = bm_cyl(bm, (0, 0, 0), r0, r0 * 0.86, (pts[k + 1] - pts[k]).length + 0.04, 7, k % 2)
            d = (pts[k + 1] - pts[k]).normalized()
            rot = Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()
            bmesh.ops.transform(bm, matrix=Matrix.Translation(pts[k]) @ rot, verts=v)
        top = pts[-1]
        fronds = 8
        for f in range(fronds):
            a = 2 * math.pi * f / fronds + local.uniform(-0.2, 0.2)
            length = local.uniform(1.6, 2.1)
            dirv = Vector((math.cos(a), math.sin(a), 0))
            side = Vector((-math.sin(a), math.cos(a), 0))
            rows = 5
            prev = None
            for r in range(rows + 1):
                t = r / rows
                centre = top + dirv * length * t + Vector((0, 0, 0.5 * t - 1.25 * t * t))
                w = 0.32 * math.sin(math.pi * min(1, t * 1.15 + 0.08))
                lv = bm.verts.new(centre + side * w - Vector((0, 0, 0.08 * w)))
                mv = bm.verts.new(centre + Vector((0, 0, 0.04)))
                rv = bm.verts.new(centre - side * w - Vector((0, 0, 0.08 * w)))
                if prev:
                    for qa, qb in ((0, 1), (1, 2)):
                        face = bm.faces.new((prev[qa], prev[qb], (lv, mv, rv)[qb], (lv, mv, rv)[qa]))
                        face.material_index = 2 + (f % 2)
                prev = (lv, mv, rv)
        for c in range(3):
            a = 2 * math.pi * c / 3
            bm_ico(bm, top + Vector((math.cos(a) * 0.16, math.sin(a) * 0.16, -0.18)), 0.11, 1, mat_index=1)
        palm = finish(name, bm, ["wood", "woodDark", "sage", "sageDark"], root)
        solidify(palm, 0.03)

    bm = bmesh.new()
    bm_cyl(bm, (0, 0, 0), 0.32, 0.32, 0.8, 10, 0)
    bm_cyl(bm, (0, 0, 0.22), 0.335, 0.335, 0.06, 10, 1)
    bm_cyl(bm, (0, 0, 0.54), 0.335, 0.335, 0.06, 10, 1)
    finish("Barrel", bm, ["wood", "ink"], root)
    bm = bmesh.new()
    bm_box(bm, (0, 0, 0.35), (0.7, 0.7, 0.7), 0, 0.04)
    bm_box(bm, (0, -0.355, 0.35), (0.08, 0.02, 0.7), 1)
    finish("Crate", bm, ["wood", "woodDark"], root)
    bm = bmesh.new()
    bm_cyl(bm, (0, 0, 0), 0.16, 0.13, 0.5, 8, 0)
    bm_cyl(bm, (0, 0, 0.48), 0.22, 0.22, 0.08, 8, 0)
    finish("Bollard", bm, "ink", root)

    # Proof layout
    xs = {"Palm_A": 20, "Palm_B": 24, "Gull": 0, "Cloud_A": 4, "Cloud_B": 10, "Cloud_C": 15, "Rock_A": -5, "Rock_B": -8, "Rock_C": -12, "Barrel": -15, "Crate": -16.5, "Bollard": -18}
    for k, x in xs.items():
        bpy.data.objects[k].location = (x, 0, 0)
    bpy.data.objects["Gull"].scale = (4, 4, 4)
    preview("props.png", (-2, 0, 0.5), 44, 0.2, 0, 50)
    for k in xs:
        bpy.data.objects[k].location = (0, 0, 0)
    bpy.data.objects["Gull"].scale = (1, 1, 1)
    # Keep the daylight studies in the proof, ship only the night scene's rocks.
    for obj in list(root.children):
        if not obj.name.startswith("Rock_"):
            obj.parent = None
    export(root, "props.glb")


PALETTE["white"] = "#fbf8f1"

build_sailboat()
build_boats()
build_buoy()
build_lighthouse()
build_dock()
build_terrain()
build_props()
print("HARBOR_ASSETS_DONE")
