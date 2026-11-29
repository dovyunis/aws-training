"""Build a single self-contained HTML page for publishing as a claude.ai Artifact.
Videos become link-out cards (artifacts can't embed YouTube). Run: python3 scripts/build_artifact.py"""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
html = (root / "index.html").read_text()
css = (root / "css/styles.css").read_text()
body = re.search(r"<body>(.*?)\s*<script src=", html, re.S).group(1)
theme = re.search(r"<script>\s*(// Apply saved theme.*?)</script>", html, re.S).group(1)
fonts = re.search(r'<link href="(https://fonts\.googleapis\.com/[^"]+)"', html).group(1)
js = "\n".join((root / p).read_text() for p in ["js/data-basic.js", "js/data-advanced.js", "js/app.js"])
assert "</script" not in js.lower()
out = f"""<title>CloudPath AWS Training</title>
<meta name="description" content="AWS training with basic and advanced tracks: lessons, videos and quizzes.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="{fonts}">
<style>
{css}
</style>
<script>{theme}</script>
{body.strip()}
<script>window.CLOUDPATH_LINK_VIDEOS = true;</script>
<script>
{js}
</script>
"""
(root / "dist").mkdir(exist_ok=True)
(root / "dist/cloudpath.html").write_text(out)
print("wrote dist/cloudpath.html", len(out), "bytes")
