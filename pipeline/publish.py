"""Push finished Shorts to the public `media` branch so Buffer can download them.

Usage: python3 publish.py REPO_CLONE_DIR file1.mp4 [file2.mp4 ...]
The `media` branch is rewritten each run (orphan commit, force push) so the repo stays small;
Buffer copies each video when upload_asset is called, so old files are not needed afterwards.
Prints one raw URL per file.
"""
import os, shutil, subprocess, sys, time, urllib.request
repo, files = sys.argv[1], sys.argv[2:]
OWNER_REPO = "bendoleshal-hub/shorts-media"
def git(*a, check=True): return subprocess.run(["git", "-C", repo, *a], check=check, capture_output=True, text=True)
git("checkout", "--orphan", "media-tmp")
git("rm", "-rf", "--cached", ".", "-q", check=False)
for f in os.listdir(repo):
    if f != ".git":
        p = os.path.join(repo, f); shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
os.makedirs(os.path.join(repo, "videos"))
names = []
for f in files:
    n = os.path.basename(f); shutil.copy(f, os.path.join(repo, "videos", n)); names.append(n)
git("add", "videos")
git("-c", "user.name=Shorts Bot", "-c", "user.email=shorts-bot@users.noreply.github.com", "commit", "-q", "-m",
    f"Media for {time.strftime('%Y-%m-%d')}\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>")
git("branch", "-M", "media-tmp", "media")
r = git("push", "-f", "origin", "media", check=False)
if r.returncode != 0: sys.exit("push failed: " + r.stderr[-500:])
for n in names:
    url = f"https://raw.githubusercontent.com/{OWNER_REPO}/media/videos/{urllib.request.quote(n)}"
    for _ in range(12):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, method="HEAD"), timeout=30) as resp:
                if resp.status == 200: break
        except Exception: pass
        time.sleep(5)
    print(url)
