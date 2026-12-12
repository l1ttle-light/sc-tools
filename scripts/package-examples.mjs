import { execFileSync } from 'node:child_process'
import { rmSync } from 'node:fs'

// Always rebuild the archive from source. Never include local data or reports.
const files = [
  '00_check_inputs.py', '01_create_h5ad.py', '02_qc_filter.py', '03_normalize_hvg.py',
  '04_pca_neighbors_umap.py', '05_markers_annotation.py', '06_export_report_assets.py',
  '07_kang.R', '08_compare.py', '09_spatial.py', '10_visium.py',
  '11_cellchat.R', '12_sensitivity.R', '13_case_tables.R', 'common.py', 'droplets.R', 'run_pbmc_pipeline.sh'
]
const zip = 'docs/public/examples.zip'
rmSync(zip, { force: true })
execFileSync('zip', ['-q', zip, 'environment.yml', 'config/parameters.yaml', 'config/samples.tsv',
  ...files.map(f => 'scripts/' + f)])
