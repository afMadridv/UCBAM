"""
Sintetiza la voz en off del reel con Edge TTS y guarda, por frase:
  public/voz/<id>.mp3   el audio
  src/voz.json          duración y tiempo de cada palabra (para los subtítulos)

Uso:  python voz/sintetizar.py        (desde la carpeta video/)
Requiere:  pip install edge-tts
"""
import asyncio
import json
from pathlib import Path

import edge_tts

RAIZ = Path(__file__).resolve().parent.parent
GUION = json.loads((RAIZ / "voz" / "guion.json").read_text(encoding="utf-8"))
SALIDA_AUDIO = RAIZ / "public" / "voz"
SALIDA_JSON = RAIZ / "src" / "voz.json"

UNIDAD = 10_000_000  # edge-tts mide en unidades de 100 ns


async def sintetizar(frase: dict) -> dict:
    voz = GUION["voces"][frase.get("idioma", "es")]
    com = edge_tts.Communicate(
        frase["texto"],
        voz["voz"],
        rate=voz.get("velocidad", "+0%"),
        pitch=voz.get("tono", "+0Hz"),
        volume=voz.get("volumen", "+0%"),
        boundary="WordBoundary",
    )
    audio = bytearray()
    palabras = []
    async for parte in com.stream():
        if parte["type"] == "audio":
            audio.extend(parte["data"])
        elif parte["type"] == "WordBoundary":
            palabras.append({
                "texto": parte["text"],
                "inicio": round(parte["offset"] / UNIDAD, 3),
                "fin": round((parte["offset"] + parte["duration"]) / UNIDAD, 3),
            })
    (SALIDA_AUDIO / f"{frase['id']}.mp3").write_bytes(bytes(audio))
    duracion = palabras[-1]["fin"] + 0.25 if palabras else 0
    return {
        "id": frase["id"],
        "escena": frase.get("escena", frase["id"]),
        "texto": frase["texto"],
        "duracion": round(duracion, 3),
        "palabras": palabras,
    }


async def main():
    SALIDA_AUDIO.mkdir(parents=True, exist_ok=True)
    resultado = [await sintetizar(f) for f in GUION["frases"]]
    SALIDA_JSON.write_text(json.dumps(resultado, ensure_ascii=False, indent=1), encoding="utf-8")
    for r in resultado:
        print(f"{r['id']:<13} {r['duracion']:>5.2f} s  {len(r['palabras'])} palabras")


asyncio.run(main())
