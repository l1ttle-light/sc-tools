from __future__ import annotations

import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from scipy.io import mmwrite
import pandas as pd
import scanpy as sc

from common import DIRS, ROOT, ensure_dirs, load_params


def load_scanpy_pbmc3k():
    sc.settings.datasetdir = ROOT / "data"
    adata = sc.datasets.pbmc3k()
    adata.var_names_make_unique()
    adata.obs["sample_id"] = "pbmc3k"
    adata.obs["group"] = "public_pbmc"
    adata.obs["batch"] = "batch1"
    adata.obs_names = [f"pbmc3k_{x}" for x in adata.obs_names]
    return adata


def load_tenx_from_samples():
    samples = pd.read_csv(ROOT / "config" / "samples.tsv", sep="\t", dtype=str)
    adatas = []
    for row in samples.itertuples(index=False):
        adata = sc.read_10x_mtx(ROOT / row.path, var_names="gene_symbols")
        adata.var_names_make_unique()
        if Path(row.path).name == "raw_feature_bc_matrix":
            with TemporaryDirectory() as temp:
                mmwrite(Path(temp) / "counts.mtx", adata.X.T)
                subprocess.run(["Rscript", "--vanilla", str(ROOT / "scripts" / "droplets.R"),
                                "call", temp], check=True)
                calls = pd.read_csv(Path(temp) / "result.tsv", sep="\t")
            calls.index = adata.obs_names
            calls.to_csv(DIRS["tables_qc"] / f"barcodes_{len(adatas)+1}.tsv", sep="\t")
            adata = adata[calls["called"].to_numpy()].copy()
        elif Path(row.path).name != "filtered_feature_bc_matrix":
            raise ValueError("Expected raw_feature_bc_matrix or filtered_feature_bc_matrix directory")
        if not adata.n_obs:
            raise ValueError(f"No called cells for {row.sample_id}")
        adata.obs["sample_id"] = row.sample_id
        adata.obs["group"] = row.group
        adata.obs["batch"] = row.batch
        adata.obs_names = [f"{row.sample_id}_{x}" for x in adata.obs_names]
        adatas.append(adata)
    if any(not a.var_names.equals(adatas[0].var_names) for a in adatas):
        raise ValueError("Different feature sets or gene order; align gene IDs first.")
    return sc.concat(adatas, merge="same")


def main() -> None:
    ensure_dirs()
    params = load_params()
    source = params["dataset"]["source"]
    adata = load_scanpy_pbmc3k() if source == "scanpy_pbmc3k" else load_tenx_from_samples()
    adata.write_h5ad(DIRS["data_interim"] / "01_raw_counts.h5ad")
    print(adata)


if __name__ == "__main__":
    main()
