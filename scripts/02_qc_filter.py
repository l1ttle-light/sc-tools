from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import scanpy as sc
from scipy.io import mmwrite

from common import DIRS, ROOT, ensure_dirs, load_params


def main():
    ensure_dirs()
    qc = load_params()["qc"]
    a = sc.read_h5ad(DIRS["data_interim"] / "01_raw_counts.h5ad")
    a.var["mt"] = a.var_names.str.upper().str.startswith("MT-")
    if not a.var.mt.any():
        raise ValueError("No MT- genes found; check species and gene symbols.")
    a.var["hb"] = a.var_names.isin(["HBA1", "HBA2", "HBB"])
    sc.pp.calculate_qc_metrics(a, qc_vars=["mt", "hb"], percent_top=None, inplace=True)
    obs = a.obs
    obs["low_genes"] = obs.n_genes_by_counts < qc["min_genes"]
    obs["high_genes"] = obs.n_genes_by_counts >= qc["max_genes_by_counts"]
    obs["high_mt"] = obs.pct_counts_mt >= qc["max_pct_mt"]
    flags = ["low_genes", "high_genes", "high_mt"]
    obs["passes_QC"] = ~obs[flags].any(axis=1)
    obs["doublet_call"] = "not tested"
    obs["doublet_score"] = np.nan
    summary = []
    for sample, frame in obs.groupby("sample_id", observed=True):
        idx = frame.index[frame.passes_QC]
        if not len(idx):
            raise ValueError(f"No cells remain in {sample}; review cutoffs.")
        with TemporaryDirectory() as tmp:
            mmwrite(Path(tmp) / "counts.mtx", a[idx].X.T)
            subprocess.run(["Rscript", "--vanilla", str(ROOT / "scripts" / "droplets.R"),
                            "score", tmp], check=True)
            pred = pd.read_csv(Path(tmp) / "result.tsv", sep="\t")
            (DIRS["logs"] / "r_versions.txt").write_text((Path(tmp) / "versions").read_text())
        obs.loc[idx, "doublet_score"] = pred.score.to_numpy()
        obs.loc[idx, "doublet_call"] = pred.call.to_numpy()
        summary.append(dict(sample_id=sample, cells_before=len(frame), cells_after=len(idx),
                            removed=len(frame)-len(idx), doublet_flags=(pred.call=="doublet").sum(),
                            **frame[flags].sum().to_dict()))
    pd.DataFrame(summary).to_csv(DIRS["tables_qc"] / "qc_summary.tsv", sep="\t", index=False)
    obs.to_csv(DIRS["tables_qc"] / "cell_audit.tsv", sep="\t")
    a.write_h5ad(DIRS["data_interim"] / "01_qc_flagged.h5ad")

    metrics = ["n_genes_by_counts", "total_counts", "pct_counts_mt"]
    fig, axes = plt.subplots(1, 3, figsize=(10, 3.6), layout="constrained")
    for ax, key in zip(axes, metrics):
        ax.violinplot([obs[key], obs.loc[obs.passes_QC, key]], showmedians=True)
        ax.set_xticks([1, 2], ["Before", "After"])
        ax.set_title(key)
    for y in [qc["min_genes"], qc["max_genes_by_counts"]]:
        axes[0].axhline(y, color="#b33", ls="--")
    axes[2].axhline(qc["max_pct_mt"], color="#b33", ls="--")
    fig.savefig(DIRS["fig_qc"] / "qc_violin.png", dpi=160)
    plt.close(fig)
    fig, ax = plt.subplots(figsize=(6, 4), layout="constrained")
    for keep, color in [(True, "#087e77"), (False, "#bc4829")]:
        sub = obs[obs.passes_QC == keep]
        ax.scatter(sub.total_counts, sub.pct_counts_mt, s=5, alpha=.55, c=color,
                   label="Kept" if keep else "Filtered")
    ax.axhline(qc["max_pct_mt"], ls="--", c="#b33")
    ax.set(xlabel="Total UMI", ylabel="Mitochondrial counts (%)")
    ax.legend()
    fig.savefig(DIRS["fig_qc"] / "qc_counts_vs_mt.png", dpi=160)
    plt.close(fig)
    a = a[obs.passes_QC].copy()
    sc.pp.filter_genes(a, min_cells=qc["min_cells"])
    a.layers["counts"] = a.X.copy()
    a.write_h5ad(DIRS["data_interim"] / "02_qc_filtered.h5ad")
    print(summary)


if __name__ == "__main__":
    main()
