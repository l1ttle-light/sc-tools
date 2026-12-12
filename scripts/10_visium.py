"""Compare three spatial expression patterns in the public Squidpy Visium H&E crop."""
import hashlib
import os
from pathlib import Path
from urllib.request import urlretrieve

import anndata as ad
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy.sparse import csr_matrix

root = Path(os.getenv("SC_OUTPUT", "."))
out = root / "results/spatial"
out.mkdir(parents=True, exist_ok=True)
path = root / "visium.h5ad"
if not path.exists():
    urlretrieve("https://ndownloader.figshare.com/files/26098382", path)
if hashlib.md5(path.read_bytes()).hexdigest() != "4d1781c8a663164a1d05f30e1f906587":
    raise ValueError("Unexpected Visium crop")
a = ad.read_h5ad(path)
coord = a.obs[["array_row", "array_col"]].astype(int).to_numpy()
index = {tuple(pair): i for i, pair in enumerate(coord)}
# Use only first-ring hexagonal array neighbours present in the crop.
edges = [(i, index[(r+dr,c+dc)]) for i,(r,c) in enumerate(coord)
         for dr,dc in [(0,2),(0,-2),(1,1),(1,-1),(-1,1),(-1,-1)]
         if (r+dr,c+dc) in index]
row, col = zip(*edges)
w = csr_matrix((np.ones(len(row)), (row,col)), shape=(a.n_obs,a.n_obs))
assert (w != w.T).nnz == 0 and w.nnz > 0
metrics = []
fig, axes = plt.subplots(1,3,figsize=(12,4), layout="constrained")
for gene, ax in zip(["Mbp","Snap25","Gad1"], axes):
    y = a.obs_vector(gene).astype(float)
    z = y - y.mean()
    moran = a.n_obs / w.sum() * (z @ (w @ z)) / (z @ z)
    metrics.append(dict(gene=gene, moran=moran, nonzero=int((y>0).sum())))
    im = ax.scatter(*a.obsm["spatial"].T, s=25, c=y, cmap="viridis")
    ax.invert_yaxis()
    ax.set_aspect("equal")
    ax.set_axis_off()
    ax.set_title(f"{gene}   I = {moran:.3f}")
    fig.colorbar(im, ax=ax, shrink=.68)
fig.savefig(out/"visium.png", dpi=160)
pd.DataFrame(metrics).to_csv(out/"visium.csv",index=False)
print(a.shape, len(edges)//2, metrics)
