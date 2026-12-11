/* dm2026 portal content, part d: formula bank, algorithms, comparisons, glossary, weak-topic seeds */

DM.formulas = [
 { id:"f-z", lec:"l1a", topic:"Preprocessing", name:"Standardization (z-score)", add:true,
   f:"z = (x − μ) / σ", vars:"x value · μ mean · σ standard deviation",
   when:"Different scales or raters; before Euclidean distance.", ex:"20, 60, 100: μ = 60, σ = 32.66 → z(100) = 1.22.",
   mist:"Using sample (n − 1) vs population (n) σ inconsistently." },
 { id:"f-mm", lec:"l1a", topic:"Preprocessing", name:"Min-max normalization", add:true,
   f:"x′ = (x − min) / (max − min)", vars:"min, max of the attribute", when:"Map to [0, 1].", ex:"70 in 20–100 → 50/80 = 0.625.", mist:"A single outlier squashes everyone else." },
 { id:"f-svd", lec:"l1a", topic:"Preprocessing", name:"SVD reduction", f:"M = U Σ V<sup>T</sup>; &nbsp; M<sub>reduced</sub> = U<sub>k</sub> Σ<sub>k</sub>", vars:"Σ singular values; keep top k",
   when:"Reduce dimensions of a matrix (e.g. document-term).", ex:"Keep k components with the largest singular values.", mist:"Lost information; new axes hard to interpret (\"Careful!!!\")." },
 { id:"f-euc", lec:"l1b", topic:"Distance", name:"Euclidean distance", f:"d(p, q) = √( Σ<sub>k</sub> (p<sub>k</sub> − q<sub>k</sub>)<sup>2</sup> )", vars:"n attributes; p<sub>k</sub>, q<sub>k</sub> k-th attribute",
   when:"Numeric data on comparable scales.", ex:"(0, 2) vs (3, 6): √(9 + 16) = 5.", mist:"Forgetting to standardize when scales differ." },
 { id:"f-mink", lec:"l1b", topic:"Distance", name:"Minkowski distance", f:"d(p, q) = ( Σ<sub>k</sub> |p<sub>k</sub> − q<sub>k</sub>|<sup>r</sup> )<sup>1/r</sup>", vars:"r = 1 Manhattan, 2 Euclidean, ∞ supremum (max difference)",
   when:"Generalizes L1, L2, L∞.", ex:"(1,2,3,4,5) vs 0: r=1 → 15, r=2 → 7.416, r=∞ → 5.", mist:"r = ∞ is the maximum difference, not infinity." },
 { id:"f-maha", lec:"l1b", topic:"Distance", name:"Mahalanobis distance", f:"d(x, y) = √( (x − y)<sup>T</sup> S<sup>−1</sup> (x − y) )", vars:"S covariance matrix of the data",
   when:"Correlated variables.", ex:"S = [[1, .8], [.8, 1]]: offset (1, 1) → 1.054; (1, −1) → 3.162.", mist:"It shrinks distance along high-correlation directions, not across them." },
 { id:"f-smc", lec:"l1b", topic:"Similarity", name:"Simple matching coefficient", f:"SMC = (M<sub>11</sub> + M<sub>00</sub>) / (M<sub>01</sub> + M<sub>10</sub> + M<sub>11</sub> + M<sub>00</sub>)", vars:"M<sub>ab</sub> = attributes where p = a and q = b",
   when:"Symmetric binary attributes.", ex:"1000000000 vs 0000001001 → 7/10 = 0.7.", mist:"Shared zeros inflate similarity on sparse data." },
 { id:"f-jac", lec:"l1b", topic:"Similarity", name:"Jaccard coefficient", f:"J = M<sub>11</sub> / (M<sub>01</sub> + M<sub>10</sub> + M<sub>11</sub>)", vars:"ignores M<sub>00</sub>",
   when:"Sparse, asymmetric binary data (baskets, documents).", ex:"Same vectors → 0/3 = 0.", mist:"Putting M<sub>00</sub> in the denominator." },
 { id:"f-cos", lec:"l1b", topic:"Similarity", name:"Cosine similarity", f:"cos(d<sub>1</sub>, d<sub>2</sub>) = (d<sub>1</sub> · d<sub>2</sub>) / (‖d<sub>1</sub>‖ ‖d<sub>2</sub>‖)", vars:"· dot product; ‖d‖ vector length",
   when:"Documents, TF-IDF vectors, retrieval.", ex:"Slide 59: 5 / (6.481 × 2.449) = 0.3150.", mist:"Slide prints ‖d2‖ = 2.245; correct is √6 = 2.449." },
 { id:"f-corr", lec:"l1b", topic:"Similarity", name:"Correlation", f:"p′<sub>k</sub> = (p<sub>k</sub> − mean(p)) / std(p); &nbsp; corr(p, q) = p′ · q′ (÷ n)", vars:"standardize both objects, then dot product",
   when:"Linear relationship, −1 to 1.", ex:"(1,2,3,4) vs (2,4,5,9) → 0.965.", mist:"Correlation captures only linear relationships." },
 { id:"f-ent", lec:"l2", topic:"Impurity", name:"Entropy", f:"H = −Σ<sub>i</sub> p<sub>i</sub> log<sub>2</sub> p<sub>i</sub>", vars:"p<sub>i</sub> class proportions",
   when:"Node impurity; information gain.", ex:"16/30 vs 14/30 → 0.9968.", mist:"Using ln instead of log<sub>2</sub>; max is 1 for 2 classes." },
 { id:"f-gini", lec:"l2", topic:"Impurity", name:"Gini index", f:"Gini = 1 − Σ<sub>j</sub> p<sub>j</sub><sup>2</sup>", vars:"p<sub>j</sub> class proportions", when:"Node impurity (CART-style).", ex:"16/30 vs 14/30 → 0.4978.", mist:"Max is 0.5 for 2 classes, not 1." },
 { id:"f-err", lec:"l2", topic:"Impurity", name:"Classification error", f:"Error = 1 − max<sub>i</sub> p<sub>i</sub>", vars:"largest class proportion", when:"Node impurity.", ex:"16/30 vs 14/30 → 0.4667.", mist:"Least sensitive of the three." },
 { id:"f-gain", lec:"l2", topic:"Decision trees", name:"Information gain", f:"Δ = I(parent) − Σ<sub>j</sub> (N(v<sub>j</sub>) / N) I(v<sub>j</sub>)", vars:"I impurity; N(v<sub>j</sub>) records in child j; N at parent",
   when:"Pick the split with the highest gain.", ex:"0.940 − (4/14·1 + 6/14·0.918 + 4/14·0.811) = 0.029.", mist:"Forgetting to weight children by size." },
 { id:"f-acc", lec:"l2", topic:"Evaluation", name:"Accuracy", f:"(a + d) / (a + b + c + d)", vars:"a TP, b FN, c FP, d TN", when:"Balanced classes.", ex:"40, 10, 20, 30 → 0.70.", mist:"Misleading with imbalanced classes." },
 { id:"f-pr", lec:"l2", topic:"Evaluation", name:"Precision, recall, F", f:"p = a / (a + c); &nbsp; r = a / (a + b); &nbsp; F = 2rp / (r + p) = 2a / (2a + b + c)", vars:"a TP, b FN, c FP",
   when:"Cost of false positives (precision) vs misses (recall).", ex:"a=40, b=10, c=20 → p 0.667, r 0.80, F 0.727.", mist:"Precision divides by the predicted column, recall by the actual row." },
 { id:"f-wacc", lec:"l2", topic:"Evaluation", name:"Weighted accuracy", f:"(w<sub>1</sub>a + w<sub>4</sub>d) / (w<sub>1</sub>a + w<sub>2</sub>b + w<sub>3</sub>c + w<sub>4</sub>d)", vars:"w<sub>i</sub> cost weights", when:"Unequal error costs.", ex:"All w = 1 → plain accuracy.", mist:"—" },
 { id:"f-micro", lec:"l2", topic:"Evaluation", name:"Micro and macro averaging", f:"micro = pooled counts; &nbsp; macro = mean of per-class scores", vars:"per-class P = diag / column sum, R = diag / row sum",
   when:"Multi-class evaluation.", ex:"Slide 28: micro 0.776, macro P 0.719, macro R 0.690.", mist:"Micro is dominated by big classes; macro weights classes equally." },
 { id:"f-ci", lec:"l2", topic:"Evaluation", name:"Confidence interval for accuracy", f:"p = [2N·ac + Z<sup>2</sup> ± Z √(Z<sup>2</sup> + 4N·ac − 4N·ac<sup>2</sup>)] / [2(N + Z<sup>2</sup>)]", vars:"N test size; ac accuracy; Z = Z<sub>α/2</sub> (1.96 for 95%)",
   when:"How trustworthy an accuracy is; compare models.", ex:"N = 100, ac = 0.8 → [0.711, 0.867].", mist:"Needs N &gt; 30 (normal approximation)." },
 { id:"f-diff", lec:"l2", topic:"Evaluation", name:"Significance of a difference between two proportions", f:"d = |p<sub>1</sub> − p<sub>2</sub>| · σ<sup>2</sup> = p<sub>1</sub>(1 − p<sub>1</sub>)/n<sub>1</sub> + p<sub>2</sub>(1 − p<sub>2</sub>)/n<sub>2</sub> · d<sub>t</sub> = d ± Z<sub>α/2</sub> σ", vars:"p₁, p₂ the two rates (accuracies or poll results); n₁, n₂ sample sizes; Z = 1.96 for 95%",
   when:"Are two models' accuracies (or two polls) really different? If d<sub>t</sub> contains 0, the difference is not significant.", ex:"Mock final Q4.2: 45% of 200 vs 50% of 150 → d = 0.05, σ = 0.0539, d<sub>t</sub> = [−0.056, 0.156] → contains 0, not significant.", mist:"Comparing the two percentages directly; forgetting the sample sizes. This formula is from the mock exam's formula sheet." },
 { id:"f-bayes", lec:"l3", topic:"Bayes", name:"Bayes theorem", f:"P(C | A) = P(A | C) P(C) / P(A)", vars:"P(C) prior; P(A | C) likelihood; P(C | A) posterior",
   when:"Reverse a conditional probability.", ex:"Defect: 0.009 / 0.10404 = 8.7%.", mist:"Swapping P(A | C) and P(C | A); ignoring the base rate." },
 { id:"f-nb", lec:"l3", topic:"Bayes", name:"Naive Bayes", f:"choose C<sub>i</sub> maximizing P(C<sub>i</sub>) Π<sub>k</sub> P(x<sub>k</sub> | C<sub>i</sub>)", vars:"class-conditional independence", when:"Fast probabilistic classifier, text.", ex:"Compare the product for every class.", mist:"Real attributes are rarely independent." },
 { id:"f-bn", lec:"l3", topic:"Bayes", name:"Bayesian network factorization", f:"P(X | C<sub>i</sub>) = Π<sub>k</sub> P(x<sub>k</sub> | Parents(x<sub>k</sub>), C<sub>i</sub>)", vars:"each variable depends on its parents", when:"Model local dependencies.", ex:"—", mist:"—" },
 { id:"f-bp", lec:"l3", topic:"Neural networks", name:"Backpropagation", f:"I<sub>j</sub> = Σ w<sub>ij</sub>O<sub>i</sub> + θ<sub>j</sub>; &nbsp; O<sub>j</sub> = 1/(1 + e<sup>−I<sub>j</sub></sup>)<br>output Err<sub>j</sub> = O<sub>j</sub>(1−O<sub>j</sub>)(T<sub>j</sub>−O<sub>j</sub>); &nbsp; hidden Err<sub>j</sub> = O<sub>j</sub>(1−O<sub>j</sub>) Σ<sub>k</sub> Err<sub>k</sub>w<sub>jk</sub><br>w<sub>ij</sub> += l·Err<sub>j</sub>·O<sub>i</sub>; &nbsp; θ<sub>j</sub> += l·Err<sub>j</sub>",
   vars:"l learning rate; T target; θ bias", when:"Training a multilayer network.", ex:"O6 = 0.474, Err6 = 0.1311, w46 → −0.261.", mist:"Output and hidden Err formulas differ; update with the OLD weights." },
 { id:"f-w", lec:"l3", topic:"Neural networks", name:"Number of weights", f:"h(N + m)", vars:"N inputs, h hidden, m outputs (one hidden layer)", when:"Network pruning questions.", ex:"N = 4, h = 5, m = 3 → 35.", mist:"Biases are not counted." },
 { id:"f-relu", lec:"l3", topic:"Neural networks", name:"ReLU", f:"ReLU(x) = max(0, x)", vars:"—", when:"Eases vanishing gradients (AlexNet).", ex:"ReLU(−2) = 0, ReLU(3) = 3.", mist:"—" },
 { id:"f-tf", lec:"l4", topic:"Text", name:"Term frequency (and BM25)", f:"tf<sub>ij</sub> = n<sub>ij</sub> / Normalization; &nbsp; BM25: n<sub>ij</sub>(k + 1) / (n<sub>ij</sub> + k), k = 1.2", vars:"n<sub>ij</sub> count of term i in doc j",
   when:"Weight terms in a document.", ex:"BM25: n = 3 → 1.571.", mist:"Normalization choices vary (sum, max)." },
 { id:"f-idf", lec:"l4", topic:"Text", name:"Inverse document frequency", f:"idf<sub>i</sub> = log(N / df<sub>i</sub>) + 1", vars:"N documents; df<sub>i</sub> docs containing term i", when:"Down-weight common terms.", ex:"N = 3, df = 1 → log10(3) + 1 = 1.477.", mist:"A term in every document gets idf = 1 (with +1), not 0." },
 { id:"f-attn", lec:"l5", topic:"Language models", name:"Scaled dot-product attention", f:"Attention(Q, K, V) = softmax(Q K<sup>T</sup> / √d<sub>k</sub>) V", vars:"Q queries, K keys, V values, d<sub>k</sub> key dimension", when:"Transformer self-attention.", ex:"—", mist:"Scale by √d<sub>k</sub>, not d<sub>k</sub>." },
 { id:"f-gibbs", lec:"l6", topic:"Topic mining", name:"Gibbs reassignment", f:"score(t) = p(topic t | doc d) × p(word w | topic t)", vars:"—", when:"LDA learning.", ex:"fish: purple 0.165 vs red 0.1 → purple.", mist:"—" },
 { id:"f-tr", lec:"l6", topic:"Topic mining", name:"TextRank score", f:"WS(V<sub>i</sub>) = (1 − d) + d Σ<sub>j∈In(V<sub>i</sub>)</sub> (w<sub>ji</sub> / Σ<sub>k∈Out(V<sub>j</sub>)</sub> w<sub>jk</sub>) WS(V<sub>j</sub>)", vars:"d damping 0.85", when:"Rank terms/sentences.", ex:"0.15 + 0.85 × 0.38 = 0.473.", mist:"Common words get high scores." },
 { id:"f-gat", lec:"l6", topic:"Graph learning", name:"GAT attention", f:"e<sub>ij</sub> = LeakyReLU(a · [W h<sub>i</sub> ⊕ W h<sub>j</sub>]); &nbsp; α<sub>ij</sub> = softmax<sub>j</sub>(e<sub>ij</sub>)", vars:"⊕ concatenation; N<sub>i</sub> neighbors", when:"Weight neighbors by importance.", ex:"—", mist:"—" },
 { id:"f-sse", lec:"l7", topic:"Clustering", name:"SSE (cohesion)", f:"SSE = Σ<sub>i</sub> Σ<sub>x∈C<sub>i</sub></sub> dist(m<sub>i</sub>, x)<sup>2</sup>", vars:"m<sub>i</sub> cluster mean", when:"Evaluate K-means; choose k (elbow).", ex:"{1,2,3}, {8,9,10,25} → 196.", mist:"Always decreases as k grows: look for the knee." },
 { id:"f-kc", lec:"l7", topic:"Clustering", name:"K-means complexity", f:"O(n × K × I × d)", vars:"n points, K clusters, I iterations, d attributes", when:"Scalability questions.", ex:"—", mist:"—" },
 { id:"f-bss", lec:"l8", topic:"Cluster validity", name:"BSS (separation)", f:"BSS = Σ<sub>i</sub> |C<sub>i</sub>| (m − m<sub>i</sub>)<sup>2</sup>", vars:"m overall mean; |C<sub>i</sub>| size", when:"How far apart clusters are.", ex:"207.4; SSE + BSS = total = 403.4.", mist:"Weight by cluster size." },
 { id:"f-sil", lec:"l8", topic:"Cluster validity", name:"Silhouette coefficient", f:"s = 1 − a/b (a &lt; b); &nbsp; s = b/a − 1 (a ≥ b)", vars:"a avg distance within own cluster; b min avg distance to another cluster", when:"Per-point and overall cluster quality.", ex:"a = 1, b = 7 → 0.857.", mist:"b uses the nearest other cluster (minimum)." },
 { id:"f-grubbs", lec:"l8", topic:"Outliers", name:"Grubbs' test", f:"G = max|X − X̄| / s", vars:"X̄ mean, s standard deviation", when:"One univariate outlier, normal data.", ex:"2,3,3,4,4,5,15 → G = 2.215.", mist:"Remove one outlier at a time and repeat." },
 { id:"f-sup", lec:"l9", topic:"Association rules", name:"Support count, support, confidence", f:"σ(X) = number of transactions containing X; &nbsp; s(X → Y) = σ(X ∪ Y) / N; &nbsp; c(X → Y) = σ(X ∪ Y) / σ(X)", vars:"N transactions; X ∪ Y = transactions containing both",
   when:"Finding frequent itemsets and strong rules.", ex:"{Milk, Diaper} → {Beer}: s = 2/5 = 0.4, c = 2/3 = 0.67.", mist:"Confidence divides by σ(X), the left-hand side, not by σ(Y)." },
 { id:"f-lat", lec:"l9", topic:"Association rules", name:"Candidate count and brute-force cost", f:"2<sup>d</sup> candidate itemsets; &nbsp; brute force O(N M w), M = 2<sup>d</sup>", vars:"d items; N transactions; M candidates; w max transaction width", when:"Why brute force fails.", ex:"100 items in one pattern → 2<sup>100</sup> − 1 ≈ 1.27 × 10<sup>30</sup> candidates.", mist:"—" },
 { id:"f-anti", lec:"l9", topic:"Association rules", name:"Apriori principle (anti-monotone)", f:"∀ X, Y : (X ⊆ Y) ⇒ s(X) ≥ s(Y)", vars:"—", when:"Pruning supersets of infrequent itemsets.", ex:"{D} infrequent → {A,D}, {C,D}, {A,C,D} all pruned.", mist:"It is about support, not confidence." },
 { id:"f-lift", lec:"l9", topic:"Association rules", name:"Lift and interest", f:"Lift = P(Y | X) / P(Y); &nbsp; I = P(X, Y) / (P(X) P(Y))", vars:"1 independent · &gt; 1 positive · &lt; 1 negative",
   when:"Checking whether a high-confidence rule is real.", ex:"Tea → Coffee: 0.75 / 0.9 = 0.833 (negative). Newspaper → coffee: 0.4 / 0.4 = 1.0.", mist:"High confidence alone can mislead." },
 { id:"f-ps", lec:"l9", topic:"Association rules", name:"Piatetsky-Shapiro and φ-coefficient", f:"PS = P(X, Y) − P(X)P(Y); &nbsp; φ = [P(X, Y) − P(X)P(Y)] / √(P(X)[1 − P(X)] P(Y)[1 − P(Y)])", vars:"0 when independent", when:"Statistical-dependence measures.", ex:"Newspaper/coffee: 0.08 − 0.2 × 0.4 = 0.", mist:"—" },
 { id:"f-corr2", lec:"l9", topic:"Association rules", name:"Correlation of A and B (slide 74)", f:"Corr(A, B) = P(A ∪ B) / (P(A) P(B))", vars:"P(A ∪ B) = probability a transaction contains both", when:"Strong rule vs interesting rule.", ex:"Games/videos: 0.4 / (0.6 × 0.75) = 0.89 → negative.", mist:"Read A ∪ B as 'both', as in itemsets." },
 { id:"f-cross", lec:"l9", topic:"Association rules", name:"Cross support and h-confidence", f:"r(X) = min{s(x<sub>1</sub>),…,s(x<sub>d</sub>)} / max{s(x<sub>1</sub>),…,s(x<sub>d</sub>)}; &nbsp; hconf(X) = min conf(X1 → X2)", vars:"X1, X2 partition X", when:"Itemsets mixing very rare and very common items.", ex:"—", mist:"—" },
 { id:"f-wsup", lec:"l9", topic:"Association rules", name:"Weighted support", f:"wsup(X) = (Σ weights of items in X) × σ(X) / N", vars:"weights from item profit", when:"Rules with weighted items.", ex:"{B, E}: (0.3 + 0.9) × 5/7 = 0.86.", mist:"—" },
 { id:"f-assoc", lec:"l9", topic:"Association rules", name:"Lab check: support, confidence, lift", add:true, f:"conf(X→Y) = sup(X ∪ Y) / sup(X); &nbsp; lift = conf / sup(Y)", vars:"sup = fraction of transactions",
   when:"Quick check on any transaction table.", ex:"{Coke}→{Milk} on Lecture 1's 4 baskets: sup 0.5, conf 1.0, lift 2.0.", mist:"Lift 1 = independent." }
];

DM.algorithms = [
 { id:"a-dt", lec:"l2", name:"Decision tree induction", input:"Labeled training set, categorical attributes", output:"A tree of attribute tests",
   steps:["start with all examples at the root","pick the attribute with the best impurity reduction (e.g. information gain)","split; recurse on each child","stop: node pure, or no samples left (or prune)"],
   cx:"Greedy, top-down", pros:"Fast, interpretable, easy rules", cons:"Overfits; axis-parallel splits; large trees; not for streams" },
 { id:"a-rf", lec:"l3", name:"Bagging / random forest", input:"Training set, number of trees k", output:"Majority-vote ensemble",
   steps:["for i = 1..k: bootstrap sample with replacement","train a tree; (random forest) at each split use a random subset of features","predict by majority vote"],
   cx:"k × tree cost", pros:"Reduces variance, stable", cons:"Less interpretable" },
 { id:"a-nb", lec:"l3", name:"Naive Bayes", input:"Labeled data, new record X", output:"Class with highest posterior",
   steps:["estimate P(C) and every P(x_k | C) from counts","for each class compute P(C) × Π P(x_k | C)","return the argmax"], cx:"One pass over data", pros:"Simple, often good", cons:"Independence assumption" },
 { id:"a-bp", lec:"l3", name:"Backpropagation training", input:"Network, training data, learning rate l", output:"Trained weights",
   steps:["initialize weights randomly","for each example: forward (I_j, O_j)","compute Err at outputs, then hidden units","update w_ij += l Err_j O_i and θ_j += l Err_j","stop: small weight changes, low error, or max iterations"],
   cx:"Per epoch ~ number of weights × examples", pros:"Learns non-linear boundaries", cons:"Vanishing gradient, data hungry, hard to interpret" },
 { id:"a-knn", lec:"l3", name:"k-nearest neighbor", input:"Training set, k, new instance", output:"Majority class of k neighbors",
   steps:["compute distance to every training instance","take the k nearest","majority vote"], cx:"O(n·d) per query", pros:"No training; simple", cons:"Slow queries; curse of dimensionality; scale-sensitive" },
 { id:"a-gibbs", lec:"l6", name:"LDA Gibbs sampling", input:"Documents, number of topics", output:"Topic per word, p(t | d), p(w | t)",
   steps:["randomly assign each word a topic","for each word: compute p(t | d) × p(w | t) for every topic","reassign the word; iterate until stable"], cx:"Iterations × words × topics", pros:"Simple to implement", cons:"Bag of words: ignores context" },
 { id:"a-tr", lec:"l6", name:"TextRank", input:"Text", output:"Ranked terms/phrases/sentences",
   steps:["build a graph of terms (slop), phrases or sentences","initialize scores","iterate WS(V_i) = (1 − d) + d Σ (w_ji / Σ w_jk) WS(V_j) until convergence","take the top-ranked nodes"], cx:"Iterations × edges", pros:"Uses structure; mutual influence", cons:"Common words score high" },
 { id:"a-km", lec:"l7", name:"K-means", input:"Points, k", output:"k clusters and centroids",
   steps:["choose k initial means","assign each point to the nearest mean","recompute means","repeat until no change"], cx:"O(n·K·I·d)", pros:"Simple, fast", cons:"Needs k; init-dependent; fails on sizes, densities, shapes; outliers" },
 { id:"a-pam", lec:"l7", name:"PAM (K-medoids)", input:"Points, k", output:"k medoids",
   steps:["choose k objects as medoids","assign others to the nearest medoid","try swapping a medoid with a random non-medoid","keep the swap if total cost drops; repeat until no change"], cx:"Expensive; does not scale (→ CLARA, CLARANS)", pros:"Robust to outliers", cons:"Slow on large data" },
 { id:"a-agg", lec:"l7", name:"Agglomerative clustering", input:"Proximity matrix", output:"Dendrogram",
   steps:["each point is a cluster","merge the two closest clusters (MIN / MAX / average / centroid / Ward)","update the proximity matrix","repeat until one cluster"], cx:"O(n²) space; O(n³) naive time (my addition)", pros:"No k needed; taxonomies", cons:"Merges are final; linkage-dependent" },
 { id:"a-db", lec:"l8", name:"DBSCAN", input:"Points, Eps, MinPts", output:"Clusters + noise",
   steps:["label points core (≥ MinPts within Eps), border, noise","remove noise","connect core points within Eps","attach border points to a core neighbor's cluster"], cx:"O(n²) naive", pros:"Arbitrary shapes, handles noise, no k", cons:"Varying densities, high dimensions, parameter choice" },
 { id:"a-snn", lec:"l8", name:"SNN clustering", input:"Similarity matrix, k, Eps, MinPts", output:"Clusters + noise",
   steps:["similarity matrix","sparsify: keep k nearest","build shared-nearest-neighbor graph","SNN density per point","core points (density ≥ MinPts)","cluster core points within Eps","discard noise","assign the rest to nearest core point"], cx:"Dominated by k-NN search", pros:"Varying density, high dimensions", cons:"More parameters" },
 { id:"a-apr", lec:"l9", name:"Apriori", input:"Transactions, minsup (and minconf for rules)", output:"Frequent itemsets, rules",
   steps:["k = 1: find frequent 1-itemsets","generate candidate (k+1)-itemsets from frequent k-itemsets","prune candidates with an infrequent subset (apriori principle)","scan the DB to count support; drop infrequent candidates","repeat until no new frequent itemsets; then build rules from each frequent itemset (binary partitions) above minconf"], cx:"Many DB scans; candidate generation is the bottleneck", pros:"Simple; pruning by anti-monotone support", cons:"Repeated scans; huge candidate sets (2^d)" },
 { id:"a-fp", lec:"l9", name:"FP-Growth", input:"Transactions, minsup", output:"Frequent itemsets",
   steps:["scan 1: count items, keep frequent ones, sort by descending frequency","scan 2: filter and reorder each transaction, insert into the FP-tree (shared prefixes add counts; header table links nodes)","for each frequent item bottom-up: collect its prefix paths (conditional pattern base)","build its conditional FP-tree and mine it recursively (pattern growth)"], cx:"Two DB scans; no candidate generation", pros:"Compressed DB, divide and conquer, fast", cons:"Tree must fit in memory (my addition)" }
];

DM.comparisons = [
 { title:"Classifiers", lec:"l3", html:`<table><thead><tr><th>Method</th><th>Idea</th><th>Strength</th><th>Weakness</th></tr></thead><tbody>
<tr><td>Decision tree</td><td>Greedy attribute splits</td><td>Interpretable, fast</td><td>Overfits, axis-parallel</td></tr>
<tr><td>Random forest</td><td>Bagging + random features</td><td>Low variance</td><td>Less interpretable</td></tr>
<tr><td>Naive Bayes</td><td>Bayes + independence</td><td>Simple, good on text</td><td>Independence assumption</td></tr>
<tr><td>Bayesian network</td><td>Graph of dependencies</td><td>Models dependencies</td><td>Needs structure</td></tr>
<tr><td>Neural network</td><td>Weighted layers + backprop</td><td>Non-linear</td><td>Data, compute, interpretability</td></tr>
<tr><td>CNN</td><td>Local filters + pooling</td><td>Images, shift tolerance</td><td>Not for long-range sequence links</td></tr>
<tr><td>kNN</td><td>Majority of nearest neighbors</td><td>No training</td><td>Slow queries, curse of dimensionality</td></tr>
<tr><td>SVM</td><td>Maximum margin</td><td>Robust boundary</td><td>Kernel/parameter choice (my addition)</td></tr></tbody></table>` },
 { title:"Text representations", lec:"l5", html:`<table><thead><tr><th></th><th>BoW / TF-IDF</th><th>Word2Vec</th><th>FastText</th><th>BERT</th></tr></thead><tbody>
<tr><td>Vector</td><td>Sparse, vocabulary-sized</td><td>Dense</td><td>Dense, subword</td><td>Dense, contextual</td></tr>
<tr><td>Semantics</td><td>No</td><td>Yes (from context)</td><td>Yes</td><td>Yes</td></tr>
<tr><td>One vector per word?</td><td>—</td><td>Yes</td><td>Yes</td><td>No: depends on sentence</td></tr>
<tr><td>Misspellings</td><td>No</td><td>No</td><td>Yes</td><td>Partly (WordPiece)</td></tr></tbody></table>` },
 { title:"RNN vs Transformer", lec:"l5", html:`<table><thead><tr><th></th><th>RNN</th><th>Transformer</th></tr></thead><tbody>
<tr><td>Order</td><td>Strictly sequential</td><td>All tokens at once (parallel)</td></tr><tr><td>Long range</td><td>Struggles</td><td>Any pair in one step</td></tr>
<tr><td>Mechanism</td><td>Hidden-state memory</td><td>Self-attention</td></tr><tr><td>Cost</td><td>Slow recurrence</td><td>Grows with n²</td></tr></tbody></table>` },
 { title:"Apriori vs FP-Growth", lec:"l9", html:`<table><thead><tr><th></th><th>Apriori</th><th>FP-Growth</th></tr></thead><tbody>
<tr><td>Candidates</td><td>Generate and test</td><td>None</td></tr><tr><td>DB scans</td><td>One per itemset length</td><td>Two</td></tr>
<tr><td>Data structure</td><td>Candidate lists (hash tree)</td><td>Compressed FP-tree + header table</td></tr><tr><td>Strategy</td><td>Level-wise, breadth-first</td><td>Divide and conquer, pattern growth</td></tr></tbody></table>` },
 { title:"Clustering methods", lec:"l8", html:`<table><thead><tr><th>Method</th><th>Needs</th><th>Shapes</th><th>Noise / outliers</th><th>Main weakness</th></tr></thead><tbody>
<tr><td>K-means</td><td>k</td><td>Globular</td><td>Sensitive</td><td>Sizes, densities, shapes; init</td></tr>
<tr><td>K-medoids</td><td>k</td><td>Globular</td><td>Robust</td><td>Slow (PAM)</td></tr>
<tr><td>Hierarchical MIN</td><td>Linkage, cut</td><td>Arbitrary</td><td>Sensitive (chaining)</td><td>Noise</td></tr>
<tr><td>Hierarchical MAX</td><td>Linkage, cut</td><td>Globular</td><td>Robust</td><td>Breaks large clusters</td></tr>
<tr><td>DBSCAN</td><td>Eps, MinPts</td><td>Arbitrary</td><td>Labels noise</td><td>Varying density, high dims</td></tr>
<tr><td>SNN</td><td>k, Eps, MinPts</td><td>Arbitrary</td><td>Labels noise</td><td>More parameters</td></tr></tbody></table>` }
];

DM.glossary = [
 ["Attribute","A property or characteristic of an object (variable, field, feature)."],
 ["Object","An entity described by attributes (record, point, sample, instance)."],
 ["KDD","Knowledge Discovery in Databases: preprocessing → data mining → evaluation."],
 ["Noise","Modification of original values."],
 ["Outlier","An object considerably different from most others."],
 ["Curse of dimensionality","As dimensions grow, data becomes sparse and distance and density lose meaning."],
 ["PCA","Projection capturing the most variation; axes = eigenvectors of the covariance matrix."],
 ["Metric","A distance with positive definiteness, symmetry and the triangle inequality."],
 ["Mahalanobis distance","Distance that accounts for covariance between variables."],
 ["Jaccard coefficient","Shared 1s divided by attributes not both 0."],
 ["Entropy","Amount of randomness, surprise or uncertainty; −Σ p log2 p."],
 ["Information gain","Parent impurity minus weighted child impurity."],
 ["Overfitting","Training error falls while test error rises; the model memorizes."],
 ["Pre-/post-pruning","Stop growing early / cut branches from a full tree."],
 ["Bagging","Bootstrap samples + majority vote; reduces variance."],
 ["Random forest","Bagging + random feature subset at each split."],
 ["Naive Bayes","Bayes classifier assuming class-conditional independence."],
 ["Bayesian network","Graph where each variable depends only on its parents."],
 ["ROC / AUC","TPR vs FPR across thresholds / area under it (1 perfect, 0.5 random)."],
 ["Perceptron","Single-layer linear learner; cannot solve XOR."],
 ["Vanishing gradient","Gradients shrink through many layers; early layers learn slowly."],
 ["Pooling","Keep the strongest response per region; shrinks the feature map."],
 ["Support vectors","Nearest points that define the SVM's maximum-margin boundary."],
 ["Stemming","Reduce words to a root form (Porter stemmer)."],
 ["TF-IDF","Term frequency × inverse document frequency."],
 ["CBOW / skip-gram","Predict target from context / context from target."],
 ["NER","Find and classify named entity mentions."],
 ["Co-reference resolution","Group mentions that refer to the same entity."],
 ["Hearst patterns","Lexical patterns for IS-A relations, e.g. 'Y such as X'."],
 ["Self-attention","Each token weighs every other token directly."],
 ["BERT","Bidirectional encoder-only Transformer trained with MLM and NSP."],
 ["RLHF","Fine-tune → reward model → PPO, using human feedback."],
 ["RAG","Retrieve evidence, augment the prompt, generate a grounded answer."],
 ["PEGASUS","Transformer for abstractive summarization via gap-sentence generation."],
 ["LDA","Latent Dirichlet Allocation: topics as word distributions."],
 ["TextRank","Graph ranking of terms/sentences with damping d = 0.85."],
 ["BERTopic","Embed → reduce → density-cluster → class-based TF-IDF."],
 ["GraphSAGE","Sample-and-aggregate neighbors; generalizes to unseen nodes."],
 ["GAT","Graph attention: neighbors weighted by learned attention."],
 ["Centroid / medoid","Mean of a cluster / most central actual object."],
 ["Dendrogram","Tree recording hierarchical merges or splits."],
 ["Core / border / noise point","≥ MinPts within Eps / near a core point / neither."],
 ["SNN","Shared nearest neighbor: edge weight = number of shared neighbors."],
 ["Silhouette","1 − a/b: cohesion vs separation for a point."],
 ["Grubbs' test","Univariate normal test removing one outlier at a time."],
 ["Support / confidence","Fraction of transactions containing X ∪ Y / how often Y appears when X does."],
 ["Frequent itemset","An itemset whose support ≥ minsup."],
 ["Apriori principle","Subsets of a frequent itemset are frequent (anti-monotone support)."],
 ["Maximal frequent itemset","Frequent, with no frequent immediate superset."],
 ["Closed itemset","No immediate superset has the same support."],
 ["FP-tree","Compressed prefix tree of frequency-sorted transactions used by FP-Growth."],
 ["Lift / interest","P(Y|X)/P(Y) = P(X,Y)/(P(X)P(Y)); 1 means independent."],
 ["Co-occurrence vs causality","Appearing together vs cause and effect; association rules show co-occurrence."],
 ["Simpson's paradox","A hidden variable makes a relationship vanish or reverse."]
];

/* seeds from your ntu cool quiz scores; app copies these into your weak list on first run */
DM.weakSeeds = [
 { lec:"l3", topic:"Bayes notation P(A | B)", note:"Bayes Theorem Example 0 / 0.4" },
 { lec:"l3", topic:"Why CNNs exist", note:"Why Convolutional Neural Networks? 0 / 0.3 (unanswered)" },
 { lec:"l5", topic:"Where LLM abilities come from", note:"Source of LLMs' Abilities 0.03 / 0.2" },
 { lec:"l7", topic:"Reading K-means failure figures", note:"Limitations of K-means 0.1 / 0.4" },
 { lec:"l3", topic:"Neural network limitations", note:"Limitations of Neural Networks 0.13 / 0.3" },
 { lec:"l4", topic:"Ambiguity in communication", note:"Problems of Communication 0.13 / 0.3" },
 { lec:"l1a", topic:"Choosing preprocessing steps", note:"What Will You Do for Chaos? 0.13 / 0.2" },
 { lec:"l2", topic:"Overfitting causes", note:"Overfitting 0.15 / 0.3" },
 { lec:"l8", topic:"SNN steps", note:"Overcoming DBSCAN Limits with SNN 0.15 / 0.3" },
 { lec:"l5", topic:"BERT design", note:"Designs of BERT 0.2 / 0.4" }
];

DM.memorize = ["Attribute-type operations table","Z values 1.96 (95%), 2.58 (99%), 1.65 (90%), 2.33 (98%)","BERT sizes 12/768/12 vs 24/1024/16","MLM 15% → 80/10/10; NSP 50/50","TextRank d = 0.85; BM25 k = 1.2","K-means complexity O(n·K·I·d)","Hearst patterns","Model timeline years (Transformer 2017, BERT 2019, GPT-3 2020, ChatGPT 2022)","FP-Growth: Han, Pei, Yin, SIGMOD 2000","Story facts: ID3 1986, Breiman 2001, perceptron 1957, XOR 1969, backprop 1986, Neocognitron 1979, AlexNet 2012"];
DM.understand = ["Why Mahalanobis shrinks correlated directions","Why information gain weights children","Precision vs recall direction in the matrix","Why small test sets give wide intervals","Base-rate effect in Bayes","Why backprop needs different Err for hidden units","Why CNNs beat fully connected nets on images","Why Transformers scale but cost n²","Why LLMs hallucinate (evaluation rewards guessing)","Why K-means fails on sizes/densities/shapes","Why SNN fixes DBSCAN's limits","Why noise affects every clustering method"];
DM.checklist = ["I can classify any attribute and list its valid operations.","I can choose preprocessing techniques for a described dataset.","I can compute every similarity measure by hand and explain Mahalanobis.","I can build a decision tree split with entropy, Gini and information gain.","I can compute precision, recall, F, micro and macro from a confusion matrix.","I can compute and interpret a confidence interval for accuracy.","I can write Bayes problems in correct P(A | B) notation and solve them.","I can trace one backpropagation step and explain NN and CNN limitations.","I can compute TF-IDF and explain BoW vs Word2Vec.","I can compare RNN, Transformer, BERT and GPT-3 and explain BERT's design.","I can explain the professor's view on LLM abilities, hallucination and RAG.","I can trace LDA Gibbs reassignment and a TextRank score.","I can run K-means by hand and recognize its failure cases in figures.","I can merge clusters with MIN, MAX and group average.","I can label DBSCAN core, border and noise points and explain SNN's steps.","I can compute SSE, BSS and silhouette.","I can compute support, confidence, lift and interest, and spot a misleading high-confidence rule.","I can build an FP-tree and explain why sorting helps.","I can tell maximal from closed itemsets.","I have completed at least two full mock exams.","My cheat sheet is written."];
