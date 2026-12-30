# The school as a model (312)

The pictures of Nakhla School's look D, "The model" (`school` element's
`model`, `homework`, `fees` and `news`), modelled and rendered here from
nothing: every shape is made by the scripts, every material is procedural.

| File | What |
| --- | --- |
| `scene.py`, `modern.py` | The scene: the base, the road, the school, the trees, the bus, the notebook, the card, the bell, the camera and the light |
| `tex.js` | The blank brass plaque and the clock's face (`node tex.js`, Playwright) |
| `pbase.py` | The model without its bus, what stands in front of the bus, and the things with their painted parts apart |
| `pbus.py` | The bus from ninety sides, with its shadow |
| `pack.py APP WEB` | The pictures the app (`mobile/assets/school3d`) and the website (`platform/web/public/school-3d`) carry, and `rows.json`, the bus's places (`studio_school_model_places.dart`) |

To make them again: `pip install bpy==5.3.1 pillow`, then in this folder
`mkdir out && node tex.js && python pbase.py && python pbus.py &&
python pack.py <app> <web>`. About 25 minutes on 4 cores.

## Credits

- The models, materials and pictures: made for Yallapp.
- Blender (GPL; what it renders is ours) and its studio lights
  `interior.exr` and `courtyard.exr`, which light the scene and show in its
  metal and glass (CC0, by Greg Zaal, from Poly Haven, shipped
  with Blender).
