# Baut ein stilisiertes 3D-Modell des Rechners (Grafikrechner im Stil eines CX II-T CAS)
# und rendert die Hero-Bilder für die Landing Page.
#
# Aufruf (ohne Blender-Oberfläche):
#   /Applications/Blender.app/Contents/MacOS/Blender -b -P 3d/build_calculator.py
#
# Ergebnis: assets/img/calc-hero.png, assets/img/calc-front.png und 3d/calculator.blend
import bpy, bmesh, math, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
IMG = os.path.join(ROOT, "assets", "img")
SCREEN_TEX = os.path.join(IMG, "calc-screen.png")

# ---------- Szene leeren ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
col = scene.collection

# ---------- Materialien ----------
def mat(name, rgb, rough=0.5, metal=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*rgb, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    if "Coat Weight" in p.inputs:
        p.inputs["Coat Weight"].default_value = coat
    return m

M_BODY = mat("Gehaeuse", (0.018, 0.018, 0.021), 0.42, coat=0.3)
M_RED = mat("Seiten rot", (0.62, 0.015, 0.03), 0.32, coat=0.5)
M_KEY = mat("Taste dunkel", (0.035, 0.035, 0.04), 0.55)
M_KEY_GREY = mat("Taste grau", (0.62, 0.63, 0.65), 0.45)
M_KEY_RED = mat("Taste ctrl", (0.75, 0.04, 0.05), 0.4)
M_PAD = mat("Touchpad", (0.012, 0.012, 0.014), 0.22, coat=0.6)
M_BEZEL = mat("Rahmen", (0.006, 0.006, 0.008), 0.15, coat=1.0)
M_TXT_W = mat("Schrift hell", (0.92, 0.92, 0.92), 0.6)
M_TXT_D = mat("Schrift dunkel", (0.04, 0.04, 0.045), 0.6)
M_TXT_R = mat("Schrift rot", (0.9, 0.12, 0.12), 0.6)

# Bildschirm: Bildtextur leuchtet
M_SCREEN = bpy.data.materials.new("Bildschirm")
M_SCREEN.use_nodes = True
nt = M_SCREEN.node_tree
p = nt.nodes["Principled BSDF"]
tex = nt.nodes.new("ShaderNodeTexImage")
if os.path.exists(SCREEN_TEX):
    tex.image = bpy.data.images.load(SCREEN_TEX)
nt.links.new(tex.outputs["Color"], p.inputs["Base Color"])
nt.links.new(tex.outputs["Color"], p.inputs["Emission Color"])
p.inputs["Emission Strength"].default_value = 1.6
p.inputs["Roughness"].default_value = 0.08
if "Coat Weight" in p.inputs:
    p.inputs["Coat Weight"].default_value = 1.0

# ---------- Hilfsfunktionen ----------
def box(name, w, h, d, x=0, y=0, z=0, bevel=0.1, material=None, segs=4):
    """Quader mit festen Maßen (cm) und abgerundeten Kanten; z = Unterseite."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= w; v.co.y *= h; v.co.z *= d
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.location = (x, y, z + d / 2)
    col.objects.link(ob)
    if bevel:
        b = ob.modifiers.new("Bevel", "BEVEL")
        b.width = bevel; b.segments = segs; b.limit_method = "NONE"
    for f in me.polygons:
        f.use_smooth = True
    if material:
        me.materials.append(material)
    ob.parent = RIG
    return ob

def label(txt, x, y, z, size=0.28, material=M_TXT_W):
    cu = bpy.data.curves.new("T_" + txt, "FONT")
    cu.body = txt
    cu.size = size
    cu.align_x = "CENTER"; cu.align_y = "CENTER"
    cu.extrude = 0.004
    ob = bpy.data.objects.new("T_" + txt, cu)
    ob.location = (x, y, z + 0.005)
    cu.materials.append(material)
    col.objects.link(ob)
    ob.parent = RIG
    return ob

def key(txt, x, y, w=0.9, h=0.55, material=M_KEY, tmat=M_TXT_W, tsize=0.24):
    k = box("Taste " + txt, w, h, 0.22, x, y, FRONT - 0.04, bevel=0.1, material=material)
    if txt:
        label(txt, x, y, FRONT + 0.18, tsize, tmat)
    return k

# Alles hängt an einem Empty, damit man das Gerät als Ganzes drehen kann
RIG = bpy.data.objects.new("Rechner", None)
col.objects.link(RIG)

# ---------- Gehäuse ----------
W, H, D = 9.0, 19.6, 1.45
FRONT = D  # Oberseite (Tastenseite) liegt bei z = D
box("Gehaeuse", W - 0.5, H, D, bevel=0.55, material=M_BODY, segs=6)
for sx in (-1, 1):  # rote Seitenteile
    box("Seite rot", 0.55, H - 1.1, D - 0.2, sx * (W / 2 - 0.3), 0, 0.1, bevel=0.25, material=M_RED, segs=5)

# Bildschirm-Rahmen + Display (4:3)
box("Rahmen", 7.6, 6.2, 0.06, 0, 5.75, FRONT - 0.02, bevel=0.25, material=M_BEZEL)
scr = box("Display", 6.6, 4.95, 0.02, 0, 5.75, FRONT + 0.03, bevel=0, material=M_SCREEN)
# UV: ganze Textur auf die Vorderseite
for poly in scr.data.polygons:
    pass
scr.data.uv_layers.new(name="UV")
uv = scr.data.uv_layers.active.data
for poly in scr.data.polygons:
    for li in poly.loop_indices:
        co = scr.data.vertices[scr.data.loops[li].vertex_index].co
        uv[li].uv = (co.x / 6.6 + 0.5, co.y / 4.95 + 0.5)

label("CX II-T", -2.55, 9.15, FRONT, 0.34, M_TXT_W)
label("CAS", 3.1, 9.15, FRONT, 0.34, M_TXT_W)

# ---------- Navigationsbereich ----------
box("Touchpad", 2.7, 2.2, 0.12, 0, 1.25, FRONT - 0.02, bevel=0.45, material=M_PAD, segs=6)
box("Touchpad Mitte", 0.75, 0.75, 0.16, 0, 1.25, FRONT - 0.02, bevel=0.2, material=M_KEY)
for i, (l, r) in enumerate([("esc", "on"), ("save", "doc"), ("tab", "menu")]):
    y = 2.15 - i * 0.9
    key(l, -3.25, y, 1.0, 0.55)
    key(r, 3.25, y, 1.0, 0.55)

# ctrl / shift / var / del
key("ctrl", -3.25, -0.35, 1.0, 0.55, M_KEY_RED)
key("shift", -2.05, -0.35, 1.0, 0.55)
key("var", 2.05, -0.35, 1.0, 0.55)
key("del", 3.25, -0.35, 1.0, 0.55)

# ---------- Zahlenblock ----------
left = [("=", "trig"), ("^", "x²"), ("eˣ", "10ˣ"), ("(", ")")]
nums = [("7", "8", "9"), ("4", "5", "6"), ("1", "2", "3"), ("0", ".", "(−)")]
right = [("÷", "×"), ("×", "÷"), ("+", "−"), ("", "enter")]
right = [("?", "□"), ("×", "÷"), ("+", "−"), ("enter", None)]
for i in range(4):
    y = -1.35 - i * 0.95
    a, b = left[i]
    key(a, -3.55, y, 0.62, 0.55, tsize=0.2)
    key(b, -2.85, y, 0.62, 0.55, tsize=0.18)
    for j, n in enumerate(nums[i]):
        key(n, -1.15 + j * 1.15, y, 1.0, 0.6, M_KEY_GREY, M_TXT_D, 0.3)
    a, b = right[i]
    if b is None:
        key(a, 3.2, y, 1.3, 0.55, tsize=0.22)
    else:
        key(a, 2.85, y, 0.62, 0.55, tsize=0.22)
        key(b, 3.55, y, 0.62, 0.55, tsize=0.22)

# ---------- Buchstaben ----------
rows = ["EE A B C D E F G ?!", "π H I J K L M N ⚑", ", O P Q R S T U ↵", "V W X Y Z ␣"]
for i, row in enumerate(rows):
    ks = row.split(" ")
    y = -5.4 - i * 0.78
    step = 0.86
    x0 = -step * (len(ks) - 1) / 2
    for j, t in enumerate(ks):
        w = 1.4 if t == "␣" else 0.7
        txt = "" if t in ("⚑", "↵", "␣") else t
        key(txt, x0 + j * step + (0.35 if t == "␣" else 0), y, w, 0.5, tsize=0.2)

# ---------- Licht ----------
def area(name, loc, energy, color, size, rot):
    l = bpy.data.lights.new(name, "AREA")
    l.energy = energy; l.color = color; l.size = size
    o = bpy.data.objects.new(name, l)
    o.location = loc; o.rotation_euler = [math.radians(a) for a in rot]
    col.objects.link(o)
    return o

area("Key", (-16, -30, 20), 14000, (1.0, 0.97, 0.93), 14, (60, 0, -30))
area("Rim blau", (20, 18, 10), 7000, (0.18, 0.45, 1.0), 10, (-70, 45, 0))
area("Rim rot", (-20, 16, 6), 3000, (1.0, 0.15, 0.15), 8, (-70, -45, 0))
area("Fill", (14, -30, 4), 4000, (0.8, 0.85, 1.0), 16, (85, 0, 25))

# Welt: fast schwarz
world = bpy.data.worlds.new("Welt")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.01, 0.011, 0.014, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.6

# ---------- Kamera ----------
cam_data = bpy.data.cameras.new("Kamera")
cam_data.lens = 85
cam = bpy.data.objects.new("Kamera", cam_data)
col.objects.link(cam)
scene.camera = cam
target = bpy.data.objects.new("Ziel", None)
col.objects.link(target)
tr = cam.constraints.new("TRACK_TO")
tr.target = target; tr.track_axis = "TRACK_NEGATIVE_Z"; tr.up_axis = "UP_Y"

# ---------- Render ----------
r = scene.render
for eng in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        r.engine = eng
        break
    except TypeError:
        pass
r.film_transparent = True
r.image_settings.file_format = "PNG"
r.image_settings.color_mode = "RGBA"
r.resolution_percentage = 100
try:
    scene.eevee.taa_render_samples = 96
    scene.eevee.use_raytracing = True
except Exception:
    pass
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast" if "AgX - Medium High Contrast" in [
    i.identifier for i in scene.view_settings.bl_rna.properties["look"].enum_items] else "None"

def shot(path, rig_rot, cam_loc, tgt, res):
    RIG.rotation_euler = [math.radians(a) for a in rig_rot]
    cam.location = cam_loc
    target.location = tgt
    r.resolution_x, r.resolution_y = res
    r.filepath = path
    bpy.ops.render.render(write_still=True)

# 1) Hero: schräg stehend, leicht gedreht
shot(os.path.join(IMG, "calc-hero.png"), (58, 0, 22), (0, -52, 22), (0, 0, 0.8), (1400, 1800))
# 2) Frontal, leicht gekippt (für Download-Bereich)
shot(os.path.join(IMG, "calc-front.png"), (78, 0, -10), (0, -62, 8), (0, 0, 0.6), (1000, 1500))

RIG.rotation_euler = [math.radians(a) for a in (58, 0, 22)]
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "calculator.blend"))
print("FERTIG")
