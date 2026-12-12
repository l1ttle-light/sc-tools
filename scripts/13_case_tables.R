# Export only derived example statistics, never per-cell or donor records.
out <- file.path(Sys.getenv("SC_OUTPUT","."), "results")
folder <- file.path(out, "teaching")
dir.create(folder, showWarnings=FALSE)
s <- read.csv(file.path(out,"kang","selected_sensitivity.csv"))
stopifnot(identical(s$gene,c("ISG15","MX1","CD14","ITSN2","FCGR3A","ADORA3")))
fits <- lapply(seq_len(nrow(s)), function(i) {
    list(gene=s$gene[i], effect=s$logFC[i], q=s$FDR[i],
         estimates=unname(unlist(s[i,paste0("fit",1:8)])),
         adjusted=unname(unlist(s[i,paste0("adj",1:8)])))
})
jsonlite::write_json(fits,file.path(folder,"sensitivity.json"),auto_unbox=TRUE,digits=12,pretty=TRUE)
e <- read.csv(file.path(out,"cellchat","edges.csv"))
counts <- read.csv(file.path(out,"cellchat","count_100.csv"),row.names=1,check.names=FALSE)
ids <- rownames(counts)
stopifnot(identical(ids,colnames(counts)), length(ids)==8, nrow(e)==8*8*175,
          !anyNA(e), !anyDuplicated(e[c("source","target","pair")]),
          all(e$score>=0), length(unique(e$pair))==175)
e <- subset(e, score>0)
e$source <- match(e$source,ids)-1
e$target <- match(e$target,ids)-1
stopifnot(!anyNA(e),all(e$p100>=0 & e$p100<=1),all(e$p1000>=0 & e$p1000<=1))
for (n in c(100,1000)) {
    count <- read.csv(file.path(out,"cellchat",paste0("count_",n,".csv")),row.names=1,check.names=FALSE)
    weight <- read.csv(file.path(out,"cellchat",paste0("weight_",n,".csv")),row.names=1,check.names=FALSE)
    stopifnot(identical(dimnames(count),dimnames(counts)),
              identical(dimnames(weight),dimnames(counts)))
    for (i in 1:8) for (j in 1:8) {
        keep <- e$source==i-1 & e$target==j-1 & e[[paste0("p",n)]]<.05
        stopifnot(sum(keep)==count[i,j],abs(sum(e$score[keep])-weight[i,j])<1e-8)
    }
}
jsonlite::write_json(list(groups=ids,edges=e),file.path(folder,"network.json"),
                     auto_unbox=TRUE,digits=12,pretty=TRUE)
