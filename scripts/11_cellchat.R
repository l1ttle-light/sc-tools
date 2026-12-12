# A single control sample for a descriptive, non-spatial network.
suppressPackageStartupMessages({
    library(SingleCellExperiment)
    library(CellChat)
})
stopifnot(as.character(packageVersion("CellChat")) == "2.2.0.9001")
root <- file.path(Sys.getenv("SC_OUTPUT", "."), "results")
out <- file.path(root, "cellchat")
dir.create(out, recursive = TRUE, showWarnings = FALSE)
source_file <- file.path(root, "kang", "kang.rda")
stopifnot(tools::md5sum(source_file) == "b890d4b6a805f6f7be00e89927d4b34e")
x <- get(load(source_file))
x <- x[, which(x$multiplets == "singlet" & x$stim == "ctrl" &
               !is.na(x$ind) & !is.na(x$cell))]
# Choose the donor with the largest minimum group size, without looking at scores.
sizes <- table(x$ind, x$cell)
chosen <- rownames(sizes)[which.max(apply(sizes, 1, min))]
x <- x[, x$ind == chosen]
m <- counts(x)
stopifnot(all(Matrix::colSums(m)>0), !anyDuplicated(colnames(m)))
expr <- log1p(m %*% Matrix::Diagonal(x = 1e4/Matrix::colSums(m)))
dimnames(expr) <- dimnames(m)
meta <- data.frame(cell_type = droplevels(x$cell), samples = factor(rep("control", ncol(m))), row.names = colnames(m))
print(dim(expr))
print(table(meta$cell_type))
obj <- createCellChat(object=expr, meta=meta, group.by="cell_type")
obj@DB <- subsetDB(CellChatDB.human, search="Secreted Signaling")
obj <- subsetData(obj)
obj <- identifyOverExpressedGenes(obj, do.fast=FALSE)
obj <- identifyOverExpressedInteractions(obj)
prepared <- obj
run_network <- function(nboot) {
    obj <- computeCommunProb(prepared, type="triMean", population.size=FALSE, nboot=nboot, seed.use=42L)
    obj <- filterCommunication(obj, min.cells=10)
    obj <- computeCommunProbPathway(obj)
    obj <- aggregateNet(obj)
    prob <- obj@net$prob
    p <- obj@net$pval
    stopifnot(identical(dim(prob), dim(p)), sum(obj@net$count) == sum(prob>0 & p<0.05))
    edges <- as.data.frame.table(prob, responseName="score", stringsAsFactors=FALSE)
    names(edges)[1:3] <- c("source", "target", "pair")
    edges$p <- as.vector(p)
    write.csv(edges, file.path(out,paste0("edges_", nboot, ".csv")),row.names=FALSE)
    write.csv(obj@net$count, file.path(out,paste0("count_",nboot,".csv")))
    write.csv(obj@net$weight, file.path(out,paste0("weight_",nboot,".csv")))
    print(dim(prob))
    print(c(positive=sum(prob>0), kept=sum(prob>0 & p<0.05), boundary=sum(prob>0 & p==0.05)))
    print(head(edges[order(-edges$score),],3))
    print(head(subset(edges, score>0 & p==0.05),3))
    print(head(subset(edges, score>0 & p>0.05),3))
    edges
}
short <- run_network(100)
long <- run_network(1000)
stopifnot(identical(short[1:3],long[1:3]), isTRUE(all.equal(short$score,long$score)))
combined <- data.frame(short, p1000=long$p)
names(combined)[5] <- "p100"
print(table(combined$p100<.05,combined$p1000<.05))
print(subset(combined, (p100<.05)!=(p1000<.05) | p100==.05))
write.csv(combined, file.path(out,"edges.csv"),row.names=FALSE)
capture.output(sessionInfo(),file=file.path(out,"versions.txt"))
