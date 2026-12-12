from __future__ import annotations

import matplotlib.pyplot as plt
import pandas as pd
import scanpy as sc

from common import DIRS, ensure_dirs, load_params


PBMC_MARKERS = {
    "T": {"CD3D", "CD3E", "TRAC", "CD3G", "TRBC1", "TRBC2"},
    "NK-like": {"KLRD1", "GNLY", "KLRF1", "NCR1"},
    "B": {"MS4A1", "CD79A", "CD79B", "BANK1"},
    "Myeloid": {"LYZ", "S100A8", "S100A9", "LST1", "MS4A7", "FCN1"},
    "DC-like": {"FCER1A", "CD1C", "CLEC10A"},
    "Platelet-like": {"PF4", "PPBP", "GP9", "ITGA2B"},
}


def export_rank_genes(adata, groupby: str, n_genes: int) -> pd.DataFrame:
    result = adata.uns["rank_genes_groups"]
    groups = result["names"].dtype.names
    rows = []
    for group in groups:
        for rank in range(min(n_genes, len(result["names"][group]))):
            rows.append(
                {
                    "cluster": group,
                    "rank": rank + 1,
                    "gene": result["names"][group][rank],
                    "score": result["scores"][group][rank],
                    "logfoldchange": result["logfoldchanges"][group][rank],
                    "pval": result["pvals"][group][rank],
                    "pval_adj": result["pvals_adj"][group][rank],
                    "groupby": groupby,
                }
            )
    return pd.DataFrame(rows)


def infer_simple_labels(markers: pd.DataFrame) -> dict[str, str]:
    labels = {}
    for cluster, table in markers.groupby("cluster"):
        top = set(table[table.logfoldchange > 0].head(30).gene)
        hits = {k: sorted(top & panel) for k, panel in PBMC_MARKERS.items()}
        candidates = [k for k, genes in hits.items() if len(genes) >= 2]
        label = candidates[0] if len(candidates) == 1 else "Review"
        labels[cluster] = label
    return labels


def main() -> None:
    ensure_dirs()
    params = load_params()
    marker_params = params["markers"]
    adata = sc.read_h5ad(DIRS["data_interim"] / "04_clustered.h5ad")

    groupby = marker_params["groupby"]
    sc.tl.rank_genes_groups(adata, groupby, method=marker_params["method"])
    markers = export_rank_genes(adata, groupby, marker_params["n_genes"])
    markers.to_csv(DIRS["tables_markers"] / f"markers_{groupby}.tsv", sep="\t", index=False)

    labels = infer_simple_labels(markers)
    if params["dataset"]["source"] != "scanpy_pbmc3k":
        labels = dict.fromkeys(labels, "Review")
    adata.obs["cell_type_guess"] = adata.obs[groupby].map(labels).astype("category")
    pd.Series(labels, name="cell_type_guess").to_csv(
        DIRS["tables_markers"] / "cluster_cell_type_guess.tsv",
        sep="\t",
        header=True,
    )

    panel = sorted((set.union(*PBMC_MARKERS.values()) | {"NKG7", "GZMB", "CCL5"}) & set(adata.var_names))
    if panel:
        sc.pl.dotplot(adata, panel, groupby=groupby, show=False)
        plt.savefig(DIRS["fig_umap"] / "marker_check.png", dpi=160, bbox_inches="tight")
        plt.close("all")

    sc.pl.umap(adata, color=["cell_type_guess"], legend_loc="on data", show=False)
    plt.savefig(DIRS["fig_umap"] / "umap_cell_type_guess.png", dpi=180, bbox_inches="tight")
    plt.close("all")

    adata.write_h5ad(DIRS["data_processed"] / "processed_scanpy.h5ad")
    print(f"Exported markers for {markers['cluster'].nunique()} clusters")


if __name__ == "__main__":
    main()
