#!/usr/bin/env python3
"""
Compile the LaTeX CV into the PDF served by the site.

Usage:
    brew install tectonic        # one-time; or any TeX install with latexmk/pdflatex
    npm run build-cv             # or: python3 scripts/build_cv.py

What it does:
  1. Compiles content/cv/cv.tex in a temporary build directory
  2. Copies the result to public/files/RushirajGadhviCV.pdf
     (the file the /cv page and Download button use)

Engines tried, in order: tectonic, latexmk, pdflatex.
No LaTeX build files are left in the repo.
"""

import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "content" / "cv" / "cv.tex"
DEST = ROOT / "public" / "files" / "RushirajGadhviCV.pdf"


def commands(tex: Path, out: Path):
    """Yield (engine name, list of commands) for each installed engine."""
    if shutil.which("tectonic"):
        yield "tectonic", [["tectonic", "--outdir", str(out), str(tex)]]
    if shutil.which("latexmk"):
        yield "latexmk", [["latexmk", "-pdf", "-interaction=nonstopmode",
                           "-halt-on-error", f"-outdir={out}", str(tex)]]
    if shutil.which("pdflatex"):
        # Two passes so \pageref{LastPage} resolves.
        run = ["pdflatex", "-interaction=nonstopmode", "-halt-on-error",
               f"-output-directory={out}", str(tex)]
        yield "pdflatex", [run, run]


def main() -> int:
    if not SRC.exists():
        print(f"error: {SRC.relative_to(ROOT)} not found", file=sys.stderr)
        return 1

    engines = list(commands(SRC, Path("/dev/null")))
    if not engines:
        print("error: no LaTeX engine found. Install one with:\n"
              "    brew install tectonic", file=sys.stderr)
        return 1

    with tempfile.TemporaryDirectory(prefix="cv-build-") as tmp:
        out = Path(tmp)
        name, cmds = next(commands(SRC, out))
        print(f"Compiling {SRC.relative_to(ROOT)} with {name}…")
        for cmd in cmds:
            result = subprocess.run(cmd, cwd=SRC.parent,
                                    capture_output=True, text=True)
            if result.returncode != 0:
                print(result.stdout[-4000:], result.stderr[-4000:],
                      sep="\n", file=sys.stderr)
                print(f"error: {name} failed (exit {result.returncode})",
                      file=sys.stderr)
                return result.returncode

        pdf = out / (SRC.stem + ".pdf")
        if not pdf.exists():
            print(f"error: {name} produced no PDF", file=sys.stderr)
            return 1

        DEST.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(pdf, DEST)

    size_kb = DEST.stat().st_size / 1024
    print(f"Wrote {DEST.relative_to(ROOT)} ({size_kb:.0f} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
