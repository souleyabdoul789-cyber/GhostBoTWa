from PIL import Image
import os
import sys

def convertir(fichier):
    if not fichier.lower().endswith((".jpg", ".jpeg")):
        print(f"Pas un JPG : {fichier}")
        return
    sortie = os.path.splitext(fichier)[0] + ".png"
    img = Image.open(fichier)
    img.save(sortie, "PNG")
    print(f"OK : {fichier} -> {sortie}")

if len(sys.argv) < 2:
    print("Usage : python3 convert.py image.jpg")
    print("Usage dossier : python3 convert.py dossier/")
    sys.exit()

cible = sys.argv[1]

if os.path.isdir(cible):
    for f in os.listdir(cible):
        chemin = os.path.join(cible, f)
        if os.path.isfile(chemin):
            convertir(chemin)
else:
    convertir(cible)

print("Fini.")
