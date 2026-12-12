import{_ as a,o as n,c as t,ak as e}from"./chunks/framework.CNBzgpPs.js";const p="/sc-tools/cases/paired.png",g=JSON.parse('{"title":"P2 · 八名供体的配对差异表达","description":"","frontmatter":{},"headers":[],"relativePath":"practice/paired.md","filePath":"practice/paired.md","lastUpdated":1797112508000}'),l={name:"practice/paired.md"};function i(o,s,r,c,d,u){return n(),t("div",null,[...s[0]||(s[0]=[e('<h1 id="p2-·-八名供体的配对差异表达" tabindex="-1">P2 · 八名供体的配对差异表达 <a class="header-anchor" href="#p2-·-八名供体的配对差异表达" aria-label="Permalink to &quot;P2 · 八名供体的配对差异表达&quot;">​</a></h1><p>**问题：**在同一位供体内，干扰素 β 条件与对照的 CD14 阳性单核细胞是否呈现一致的表达变化？</p><p>使用 <a href="https://www.nature.com/articles/nbt.4042" target="_blank" rel="noreferrer">Kang 等人的研究</a> 在 Bioconductor 发布的 <a href="https://bioconductor.org/packages/release/bioc/vignettes/muscat/inst/doc/analysis.html" target="_blank" rel="noreferrer">EH2259</a>。这是一项基于公开注释的二次分析，不重新判别供体或重做原论文的全部预处理。</p><h2 id="设计与检验" tabindex="-1">设计与检验 <a class="header-anchor" href="#设计与检验" aria-label="Permalink to &quot;设计与检验&quot;">​</a></h2><div class="language-bash vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang">bash</span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span style="--shiki-light:#6F42C1;--shiki-dark:#B392F0;">Rscript</span><span style="--shiki-light:#005CC5;--shiki-dark:#79B8FF;"> --vanilla</span><span style="--shiki-light:#032F62;--shiki-dark:#9ECBFF;"> scripts/07_kang.R</span></span></code></pre></div><p>从 29,065 个条目中选用有供体和细胞注释的单细胞条目。限定 CD14 阳性单核细胞，按供体和条件求和。16 份汇总样本每份含 126 至 779 个细胞。设计式 <code>~ donor + condition</code>，对照为基线。edgeR 过滤低表达基因、计算归一化因子、估计离散度并执行准似然检验。共检验 5,125 个基因。</p><p><img src="'+p+`" alt="八位供体在两种条件下的配对表达，每条线是一位供体"></p><p>纵轴为每百万计数的对数值，线连接同一人。图中三项按免疫应答与群体命名两种用途选取，表中另列最接近 0.05 上方的边界例和一个未通过的髓系相关基因。</p><table tabindex="0"><thead><tr><th>基因</th><th style="text-align:right;">log₂ 变化倍数</th><th style="text-align:right;"><abbr title="Benjamini-Hochberg 多重检验校正方法">BH</abbr> 校正值</th><th>解释</th></tr></thead><tbody><tr><td>ISG15</td><td style="text-align:right;">+7.67</td><td style="text-align:right;">6.61 × 10⁻¹¹</td><td>8 对均升高</td></tr><tr><td>MX1</td><td style="text-align:right;">+5.91</td><td style="text-align:right;">5.11 × 10⁻¹¹</td><td>8 对均升高</td></tr><tr><td>CD14</td><td style="text-align:right;">−2.48</td><td style="text-align:right;">1.54 × 10⁻¹⁰</td><td>8 对均降低，命名标志也会变化</td></tr><tr><td>ITSN2</td><td style="text-align:right;">+0.32</td><td style="text-align:right;">0.0500097</td><td>未达 0.05，不能先四舍五入再筛选</td></tr><tr><td>FCGR3A</td><td style="text-align:right;">−0.24</td><td style="text-align:right;">0.112</td><td>未获得充分证据，并非证明没有变化</td></tr></tbody></table><p><a href="./sensitivity.html">逐位去掉供体后重算这五个基因</a> · <a href="/sc-tools/biology/interferon.html">理解干扰素信号和标志变化</a></p><h2 id="可以怎样表述" tabindex="-1">可以怎样表述 <a class="header-anchor" href="#可以怎样表述" aria-label="Permalink to &quot;可以怎样表述&quot;">​</a></h2><p>在本组供体与既有注释下，CD14 阳性单核细胞显示一致的干扰素应答转录变化。不能把 CD14 表达下降解释为该类细胞绝对数量减少；也不能从这一批样本推断所有人群。若用 CD14 表达重新筛选处理组，还可能引入条件相关的选择偏差。</p><p>结果目录 <code>results/kang/</code> 包含样本计数表、汇总矩阵、完整检验表、配对图和版本记录。实测 R 4.4.2、edgeR 4.4.2。</p><details class="details custom-block"><summary>查看完整 R 脚本</summary><div class="language- vp-adaptive-theme"><button title="Copy Code" class="copy"></button><span class="lang"></span><pre class="shiki shiki-themes github-light github-dark vp-code" tabindex="0"><code><span class="line"><span># Reanalyse the released Kang18_8vs8 annotations, without reassigning cell types.</span></span>
<span class="line"><span>suppressPackageStartupMessages({</span></span>
<span class="line"><span>    library(SingleCellExperiment)</span></span>
<span class="line"><span>    library(edgeR)</span></span>
<span class="line"><span>})</span></span>
<span class="line"><span>dir &lt;- file.path(Sys.getenv(&quot;SC_OUTPUT&quot;, &quot;.&quot;), &quot;results&quot;, &quot;kang&quot;)</span></span>
<span class="line"><span>dir.create(dir, recursive = TRUE, showWarnings = FALSE)</span></span>
<span class="line"><span>file &lt;- file.path(dir, &quot;kang.rda&quot;)</span></span>
<span class="line"><span>if (!file.exists(file)) download.file(&quot;https://experimenthub.bioconductor.org/fetch/2259&quot;, file, mode = &quot;wb&quot;)</span></span>
<span class="line"><span>stopifnot(tools::md5sum(file) == &quot;b890d4b6a805f6f7be00e89927d4b34e&quot;)</span></span>
<span class="line"><span>x &lt;- get(load(file))</span></span>
<span class="line"><span>x &lt;- x[, which(x$multiplets == &quot;singlet&quot; &amp; !is.na(x$ind) &amp; !is.na(x$cell))]</span></span>
<span class="line"><span>tab &lt;- as.data.frame(table(donor=x$ind, condition=x$stim, cell=x$cell))</span></span>
<span class="line"><span>write.csv(tab, file.path(dir, &quot;composition.csv&quot;), row.names = FALSE)</span></span>
<span class="line"><span>a &lt;- x[, x$cell == &quot;CD14+ Monocytes&quot;]</span></span>
<span class="line"><span>groups &lt;- split(seq_len(ncol(a)), interaction(a$ind, a$stim, drop=TRUE))</span></span>
<span class="line"><span>meta &lt;- do.call(rbind, lapply(groups, function(i)</span></span>
<span class="line"><span>    data.frame(donor=factor(a$ind[i[1]]), condition=a$stim[i[1]], cells=length(i))))</span></span>
<span class="line"><span>stopifnot(all(table(meta$donor,meta$condition)==1), nrow(meta)==16, min(meta$cells)&gt;=20)</span></span>
<span class="line"><span>counts_by_sample &lt;- vapply(groups, function(i) Matrix::rowSums(counts(a)[,i]), numeric(nrow(a)))</span></span>
<span class="line"><span>rownames(counts_by_sample) &lt;- rownames(a)</span></span>
<span class="line"><span>design &lt;- model.matrix(~ donor + condition, meta)</span></span>
<span class="line"><span>y &lt;- DGEList(counts_by_sample)</span></span>
<span class="line"><span>y &lt;- calcNormFactors(y[filterByExpr(y, design=design),,keep.lib.sizes=FALSE])</span></span>
<span class="line"><span>fit &lt;- glmQLFit(estimateDisp(y, design), design)</span></span>
<span class="line"><span>test &lt;- glmQLFTest(fit, coef=&quot;conditionstim&quot;)</span></span>
<span class="line"><span>tt &lt;- topTags(test, n=Inf)$table</span></span>
<span class="line"><span>write.csv(tt, file.path(dir, &quot;cd14_de.csv&quot;))</span></span>
<span class="line"><span>write.csv(meta, file.path(dir, &quot;samples.csv&quot;))</span></span>
<span class="line"><span>saveRDS(counts_by_sample, file.path(dir, &quot;pseudobulk.rds&quot;))</span></span>
<span class="line"><span>genes &lt;- c(&quot;ISG15&quot;, &quot;MX1&quot;, &quot;CD14&quot;)</span></span>
<span class="line"><span>print(tt[genes,])</span></span>
<span class="line"><span>print(dim(tt))</span></span>
<span class="line"><span>print(range(meta$cells))</span></span>
<span class="line"><span>logcpm &lt;- cpm(y, log=TRUE)</span></span>
<span class="line"><span>png(file.path(dir, &quot;paired.png&quot;), width=1500,height=640,res=155)</span></span>
<span class="line"><span>par(mfrow=c(1,3), mar=c(4,4,3,1))</span></span>
<span class="line"><span>for (g in genes) {</span></span>
<span class="line"><span>    z &lt;- matrix(logcpm[g,], ncol=2, byrow=FALSE)</span></span>
<span class="line"><span>    stopifnot(identical(meta$donor[1:8],meta$donor[9:16]))</span></span>
<span class="line"><span>    print(c(g, sum(z[,2]&gt;z[,1])))</span></span>
<span class="line"><span>    matplot(t(z), type=&quot;b&quot;, lty=1, pch=16, lwd=2, col=&quot;#10766FA0&quot;, xaxt=&quot;n&quot;,</span></span>
<span class="line"><span>            xlab=&quot;&quot;, ylab=&quot;log2 CPM&quot;, main=g, bty=&quot;l&quot;, xlim=c(.85,2.15))</span></span>
<span class="line"><span>    axis(1,1:2,c(&quot;Control&quot;,&quot;IFN-beta&quot;))</span></span>
<span class="line"><span>}</span></span>
<span class="line"><span>dev.off()</span></span>
<span class="line"><span>capture.output(sessionInfo(),file=file.path(dir,&quot;versions.txt&quot;))</span></span>
<span class="line"><span># Compact public benchmark for the optional integration exercise.</span></span>
<span class="line"><span>set.seed(42)</span></span>
<span class="line"><span>idx &lt;- unlist(lapply(split(seq_len(ncol(x)), interaction(x$ind,x$cell,x$stim)), function(i)</span></span>
<span class="line"><span>    if (length(i)&gt;24) sample(i,24) else i))</span></span>
<span class="line"><span>b &lt;- x[,idx]</span></span>
<span class="line"><span>m &lt;- counts(b)</span></span>
<span class="line"><span>Matrix::writeMM(m[Matrix::rowSums(m)&gt;0,], file.path(dir,&quot;benchmark.mtx&quot;))</span></span>
<span class="line"><span>write.csv(as.data.frame(colData(b))[,c(&quot;ind&quot;,&quot;stim&quot;,&quot;cell&quot;)],file.path(dir,&quot;benchmark.csv&quot;),row.names=FALSE)</span></span></code></pre></div></details><p><a href="./">运行环境</a> · <a href="/sc-tools/statistics/design.html">配对模型</a> · <a href="/sc-tools/papers/kang.html">原论文与复算范围</a></p>`,15)])])}const m=a(l,[["render",i]]);export{g as __pageData,m as default};
