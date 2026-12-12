from __future__ import annotations

import scanpy as sc

from common import DIRS, ensure_dirs, load_params


def main() -> None:
    ensure_dirs()
    params = load_params()
    adata = sc.read_h5ad(DIRS["data_interim"] / "02_qc_filtered.h5ad")

    sc.pp.normalize_total(adata, target_sum=params["normalization"]["target_sum"])
    if params["normalization"].get("log1p", True):
        sc.pp.log1p(adata)

    hvg = params["hvg"]
    sc.pp.highly_variable_genes(
        adata,
        flavor=hvg["flavor"],
        min_mean=hvg["min_mean"],
        max_mean=hvg["max_mean"],
        min_disp=hvg["min_disp"],
    )
    # Keep full log expression and raw counts; only the PCA input is scaled.
    hvg_data = adata[:, adata.var["highly_variable"]].copy()

    regress_vars = params.get("scale", {}).get("regress_out", [])
    if regress_vars:
        sc.pp.regress_out(hvg_data, regress_vars)
    sc.pp.scale(hvg_data, max_value=params["scale"]["max_value"])

    adata.obsm["scaled_hvg"] = hvg_data.X
    adata.write_h5ad(DIRS["data_interim"] / "03_normalized_hvg.h5ad")
    print(f"Full matrix: {adata.n_obs} cells x {adata.n_vars} genes")


if __name__ == "__main__":
    main()
