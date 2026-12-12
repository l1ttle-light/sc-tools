# Hold the tested gene family fixed; refit normalization and dispersion per deletion.
suppressPackageStartupMessages(library(edgeR))
dir <- file.path(Sys.getenv("SC_OUTPUT", "."), "results", "kang")
counts <- readRDS(file.path(dir, "pseudobulk.rds"))
meta <- read.csv(file.path(dir, "samples.csv"), row.names=1)
meta$donor <- factor(meta$donor)
meta$condition <- factor(meta$condition, levels=c("ctrl","stim"))
stopifnot(identical(colnames(counts),rownames(meta)),all(table(meta$donor,meta$condition)==1),
          nlevels(meta$donor)==8, !anyNA(meta))
design <- model.matrix(~donor+condition, meta)
universe <- filterByExpr(DGEList(counts), design=design)
refit <- function(keep) {
    sub <- droplevels(meta[keep,])
    d <- model.matrix(~donor+condition, sub)
    y <- calcNormFactors(DGEList(counts[universe,keep]))
    test <- glmQLFTest(glmQLFit(estimateDisp(y,d),d),coef="conditionstim")
    topTags(test,n=Inf,sort.by="none")$table
}
full <- refit(rep(TRUE,nrow(meta)))
previous <- read.csv(file.path(dir,"cd14_de.csv"),row.names=1)
stopifnot(max(abs(full$logFC-previous[rownames(full),"logFC"])) < 1e-6)
fits <- lapply(levels(meta$donor),function(d) refit(meta$donor != d))
stopifnot(all(vapply(fits,function(f) identical(rownames(f),rownames(full)),logical(1))))
fc <- vapply(fits,function(f) f$logFC,numeric(nrow(full)))
q <- vapply(fits,function(f) f$FDR,numeric(nrow(full)))
res <- data.frame(gene=rownames(full), logFC=full$logFC,FDR=full$FDR,
                  low=apply(fc,1,min),high=apply(fc,1,max),
                  same_sign=rowSums(sign(fc)==sign(full$logFC)), pass=rowSums(q<0.05))
write.csv(res,file.path(dir,"sensitivity.csv"),row.names=FALSE)
genes <- c("ISG15","MX1","CD14","ITSN2","FCGR3A","ADORA3")
sel <- match(genes,res$gene)
print(res[sel,])
print(c(n=nrow(res),full=sum(res$FDR<.05),stable=sum(res$FDR<.05 & res$pass==8),
        flips=sum(res$same_sign<8)))
# Save only anonymous refit columns, in the same order for each gene.
write.csv(cbind(res[sel,], setNames(as.data.frame(fc[sel,]), paste0("fit",1:8)),
                setNames(as.data.frame(q[sel,]), paste0("adj",1:8))),
          file.path(dir,"selected_sensitivity.csv"),row.names=FALSE)
capture.output(sessionInfo(),file=file.path(dir,"sensitivity_versions.txt"))
