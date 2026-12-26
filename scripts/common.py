from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

import yaml


ROOT = Path(__file__).resolve().parents[1]

OUTPUT = Path(os.environ.get("SC_OUTPUT", ROOT)).resolve()
DIRS = {
    "data_raw": OUTPUT / "data" / "raw",
    "data_interim": OUTPUT / "data" / "interim",
    "data_processed": OUTPUT / "data" / "processed",
    "fig_qc": OUTPUT / "results" / "figures" / "qc",
    "fig_umap": OUTPUT / "results" / "figures" / "umap",
    "tables_qc": OUTPUT / "results" / "tables" / "qc",
    "tables_markers": OUTPUT / "results" / "tables" / "markers",
    "reports": OUTPUT / "results" / "reports",
    "logs": OUTPUT / "logs",
}


def ensure_dirs() -> None:
    for path in DIRS.values():
        path.mkdir(parents=True, exist_ok=True)


def load_params() -> dict[str, Any]:
    with (ROOT / "config" / "parameters.yaml").open("r", encoding="utf-8") as handle:
        params = yaml.safe_load(handle)
    if params["clustering"]["method"] != "leiden":
        raise ValueError("Only clustering.method=leiden is supported by the P1 report.")
    if "output_prefix" in params["dataset"]:
        raise ValueError("Use SC_OUTPUT to select the output directory instead of dataset.output_prefix.")
    if params["normalization"].get("log1p", True) is not True or params["hvg"]["flavor"] != "seurat":
        raise ValueError("P1 requires log1p=true and hvg.flavor=seurat; other inputs require a separate pipeline.")
    if params["neighbors"]["n_pcs"] > params["pca"]["n_comps"]:
        raise ValueError("neighbors.n_pcs cannot exceed pca.n_comps.")
    return params


def write_json(path: Path, payload: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")


def step_path(name: str) -> Path:
    return DIRS["data_interim"] / name
