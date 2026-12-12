"""Teaching benchmark on the balanced subset exported by 07_kang.R."""
import os
from pathlib import Path

import harmonypy
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import scanpy as sc
import scvi
import torch
from scipy.io import mmread
from sklearn.neighbors import NearestNeighbors

directory = Path(os.getenv("SC_OUTPUT", ".")) / "results/kang"
scvi.settings.seed = 42
torch.set_num_threads(4)
meta = pd.read_csv(directory / "benchmark.csv", dtype={"ind": str})
meta.index = meta.index.astype(str)
a = sc.AnnData(mmread(directory / "benchmark.mtx").T.tocsr().astype("float32"), obs=meta)
a.layers["counts"] = a.X.copy()
sc.pp.normalize_total(a, target_sum=10000)
sc.pp.log1p(a)
sc.pp.highly_variable_genes(a, n_top_genes=1500, subset=True)
sc.pp.pca(a, n_comps=20, random_state=42)
z = a.obsm["X_pca"]
h = harmonypy.run_harmony(z, meta, "ind", random_state=42, verbose=False).Z_corr.T
assert z.shape == h.shape
scvi.model.SCVI.setup_anndata(a, layer="counts", batch_key="ind")
model = scvi.model.SCVI(a, n_latent=20)
model.train(max_epochs=20, accelerator="cpu", devices=1, enable_progress_bar=False)
rows = []
fig, axes = plt.subplots(2, 3, figsize=(12, 7), layout="constrained")
for col, (name, rep) in enumerate([("PCA", z), ("Harmony", h), ("scVI", model.get_latent_representation())]):
    nbr = NearestNeighbors(n_neighbors=15).fit(rep).kneighbors(return_distance=False)
    def match(key):
        vals = meta[key].to_numpy()
        return float(np.mean(vals[nbr] == vals[:, None]))
    rows.append(dict(method=name, cells=a.n_obs, other_donor=1-match("ind"),
                     same_label=match("cell"), same_condition=match("stim")))
    a.obsm["rep"] = rep
    sc.pp.neighbors(a, use_rep="rep", n_neighbors=15, random_state=42)
    sc.tl.umap(a, random_state=42)
    for row, key in enumerate(["cell", "stim"]):
        sc.pl.umap(a, color=key, title=name if not row else "", show=False, ax=axes[row,col],
                   legend_loc="right margin" if col==2 else "none", size=9, frameon=False)
fig.savefig(directory / "compare.png", dpi=155, bbox_inches="tight")
print(pd.DataFrame(rows).to_string(index=False))
pd.DataFrame(rows).to_csv(directory / "compare.csv", index=False)
