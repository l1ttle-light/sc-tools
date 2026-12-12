"""Replay P4 and P5 on the public Squidpy IMC tissue field."""
import hashlib
import os
from pathlib import Path
from urllib.request import urlretrieve

import anndata as ad
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.neighbors import NearestNeighbors

root = Path(os.getenv("SC_OUTPUT", "."))
out = root / "results/spatial"
out.mkdir(parents=True, exist_ok=True)
source = root / "imc.h5ad"
if not source.exists():
    urlretrieve("https://ndownloader.figshare.com/files/26098406", source)
if hashlib.md5(source.read_bytes()).hexdigest() != "193420f1905f3336d132db4c257c526d":
    raise ValueError("Unexpected IMC dataset; check source and release.")
a = ad.read_h5ad(source)
assert a.shape == (4668, 34)
pos = a.obsm["spatial"]
classes = a.obs["cell type"]
types = np.select([classes == "T cells", classes == "macrophages",
                   classes.str.contains("tumor cell")],
                  ["T", "Macrophage", "Tumor"], default="Other")
counts = pd.Series(types).value_counts()
counts.to_csv(out / "counts.csv")
print(counts)
fig, ax = plt.subplots(figsize=(8, 5), layout="constrained")
for key, color in [("Tumor", "#cbb9b3"), ("Other", "#829c96"), ("Macrophage", "#dd6318"), ("T", "#1843ac")]:
    xy = pos[types == key]
    ax.scatter(*xy.T, label=key, s=6, c=color)
ax.set_aspect("equal")
ax.invert_yaxis()
ax.set_axis_off()
ax.legend(loc="center left", bbox_to_anchor=(1, .5), frameon=False)
fig.savefig(out / "field.png", dpi=170)

# Directed edges: question is about neighbours of T cells, not symmetric contacts.
rng = np.random.default_rng(42)
rows = []
fig, axes = plt.subplots(1, 3, figsize=(10, 3.4), layout="constrained")
for ax, k in zip(axes, [4, 8, 16]):
    nn = NearestNeighbors(n_neighbors=k).fit(pos).kneighbors(return_distance=False)
    def fraction(labels):
        return np.mean(labels[nn[labels == "T"]] == "Macrophage")
    observed = fraction(types)
    null = np.array([fraction(rng.permutation(types)) for _ in range(999)])
    p = (1 + np.sum(null >= observed)) / 1000
    rows.append(dict(k=k, observed=observed, null_mean=null.mean(), enrichment_p=p))
    ax.hist(null * 100, bins=20, color="#92bdb9")
    ax.axvline(observed * 100, color="#a63b17", lw=2)
    ax.set(xlabel="Macrophage neighbors (%)", title=f"k = {k}")
axes[0].set_ylabel("Permutations")
fig.savefig(out / "null.png", dpi=160)
print(pd.DataFrame(rows))
pd.DataFrame(rows).to_csv(out / "neighbours.csv", index=False)
