args <- commandArgs(trailingOnly = TRUE)
set.seed(42)
path <- args[2]
x <- as(Matrix::readMM(file.path(path, "counts.mtx")), "CsparseMatrix")
rownames(x) <- paste0("g", seq_len(nrow(x)))
colnames(x) <- paste0("c", seq_len(ncol(x)))
if (args[1] == "call") {
    calls <- DropletUtils::emptyDrops(x, lower = 100, niters = 10000)
    out <- data.frame(total = calls$Total, FDR = calls$FDR,
                      called = !is.na(calls$FDR) & calls$FDR <= 0.01)
} else {
    sce <- scDblFinder::scDblFinder(x, BPPARAM = BiocParallel::SerialParam(RNGseed = 42))
    stopifnot(identical(colnames(sce), colnames(x)))
    out <- data.frame(score = sce$scDblFinder.score, call = sce$scDblFinder.class)
    writeLines(paste("scDblFinder", packageVersion("scDblFinder"), "DropletUtils",
                     packageVersion("DropletUtils"), R.version.string), file.path(path, "versions"))
}
write.table(out, file.path(path, "result.tsv"), sep = "\t", row.names = FALSE, quote = FALSE)
