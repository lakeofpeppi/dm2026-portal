/* data mining atlas: content part 4 (clustering, Sessions 8–9; association rules, Session 10) */
(function () {
const A = DM.atlas;
const N = o => A.nodes.push(o);
const E = (from, to, type, why) => A.edges.push({ from, to, type, why });

/* ======================= CLUSTERING ======================= */
N({ id: "clu", n: "Clustering", a: "clu", k: "area", l: "l7", s: "basics", sl: "Sessions 8–9, slides 1–13", sup: "unsupervised",
  d: "Group objects so they are similar within a cluster and dissimilar to other clusters, with no predefined classes (unsupervised classification).",
  why: "To discover groups nobody has labelled: customer segments, species families, kinds of documents.",
  io: { in: "Objects and a similarity or distance measure; usually a parameter (K, Eps/MinPts, a linkage rule).", lab: "No: class labels are unknown (slide 4, Sessions 3–4).", out: "Cluster assignments (and sometimes a hierarchy or noise labels)." },
  how: { steps: ["Pick a cluster notion (well-separated, center-based, contiguity-based, density-based, conceptual, objective function).", "Pick a method from the five categories: partitioning, hierarchical, density-based, grid-based, model-based.", "Validate the result (cluster validity)."] },
  use: ["No labels; the goal is to discover or separate groups.", "Requirements to weigh (slide 6): scalability, noise, high dimensionality, arbitrary shapes, minimal parameters, interpretability."],
  avoid: ["You already have labelled examples of the categories you want: classification."],
  clue: ["\"group\", \"separate into families\", \"segments\", \"no labels\", \"discover\""],
  trap: ["Not cluster analysis (slide 3): supervised classification, simple segmentation (alphabetical groups), results of a query, graph partitioning."],
  just: "Say there are no labels and the goal is to discover structure; then pick the method from the data's shape, density and noise.",
  conf: [["cls", "Clustering: no labels; classification: labels."], ["topic", "Topic mining groups words into topics; clustering groups objects [i]."]],
  ex: ["3.1", "3.2", "4.1", "5.1", "5.2"] });
N({ id: "clutypes", n: "Types of clusters", a: "clu", k: "concept", p: "clu", l: "l7", s: "basics", sl: "Sessions 8–9, slides 7–12",
  d: "Well-separated; center-based (closer to its centroid or medoid); contiguity-based (closer to some point in the cluster, chains); density-based (dense regions separated by sparse ones, irregular shapes with noise); conceptual (shared property); objective function.",
  why: "Each algorithm assumes one notion: K-means assumes center-based, MIN assumes contiguity, DBSCAN assumes density [i]." });
N({ id: "clucat", n: "Five categories of clustering methods", a: "clu", k: "family", p: "clu", l: "l7", s: "basics", sl: "Sessions 8–9, slide 13",
  d: "Partitioning algorithms, hierarchy algorithms, density-based, grid-based (multi-level granularity), model-based (fit a model per cluster). Grid-based and model-based are only named on slide 13 [ns: not taught further]." });
N({ id: "partitional", n: "Partitioning algorithms", a: "clu", k: "family", p: "clucat", l: "l7", s: "kmeans", sl: "Sessions 8–9, slides 13–27",
  d: "Construct a partition of the data into K groups and evaluate it by some criterion (e.g. SSE). K-means and K-medoids." });
N({ id: "kmeans", n: "K-means", a: "clu", k: "algorithm", p: "partitional", l: "l7", s: "kmeans", sl: "Sessions 8–9, slides 14–21", sup: "unsupervised",
  d: "Partitioning method: each cluster is represented by its mean (centroid); points join the nearest centroid; centroids move to the mean; repeat until converged.",
  io: { in: "Numeric data (a distance: Euclidean, cosine, correlation) and K.", lab: "No.", out: "K clusters and their centroids; SSE." },
  how: { math: "SSE = Σᵢ Σₓ∈Cᵢ dist(mᵢ, x)²; complexity O(n × K × I × d)", steps: ["Randomly initialize K means.", "Assign each object to the nearest mean.", "Recompute each mean.", "Repeat until assignments stop changing."], ex: "1, 2, 3, 8, 9, 10, 25 with K = 2 from 1 and 8 → {1,2,3}, {8,9,10,25}, means 2 and 13, SSE 196: the outlier 25 adds 144." },
  use: ["Roughly round (globular), well-separated clusters of similar size and density; large data (fast)."],
  avoid: ["Differing sizes, differing densities, non-globular shapes, outliers; K unknown; results vary with initialization (slide 21)."],
  alt: [["dbscan", "Arbitrary shapes and noise."], ["kmedoids", "Outliers."], ["agglo", "No K up front; a hierarchy is wanted."]],
  clue: ["\"K groups\", \"centroid\", \"compact round clusters\""],
  trap: ["K-means never ignores outliers: every point must join a cluster.", "kNN (classification) ≠ K-means (clustering)."],
  just: "Point to round, similar-sized, well-separated blobs in the plot and say K-means' nearest-centroid boundaries fit them.",
  conf: [["knn", "Supervised vs unsupervised."], ["kmedoids", "Mean vs real central object."]], ex: ["3.1", "4.1"] });
N({ id: "sse", n: "SSE (sum of squared errors)", a: "clu", k: "measure", p: "kmeans", l: "l7", s: "kmeans", sl: "Sessions 8–9, slides 19, 58–59",
  d: "Sum over all points of the squared distance to their cluster's representative. Lower = tighter clusters (cohesion). Used to compare clusterings and, via the knee of SSE vs K, to estimate the number of clusters.",
  trap: ["SSE always drops as K grows, so pick the knee, not the minimum."] });
N({ id: "initcent", n: "Initial centroid problem and fixes", a: "clu", k: "concept", p: "kmeans", l: "l7", s: "kmeans", sl: "Sessions 8–9, slides 17–18",
  d: "Results depend on the random starting centroids. Fixes: multiple runs (probability is not on your side), hierarchical clustering on a sample, pick more than K and keep the most separated, postprocessing, bisecting K-means." });
N({ id: "bisecting", n: "Bisecting K-means", a: "clu", k: "algorithm", p: "kmeans", l: "l7", s: "kmeans", sl: "Sessions 8–9, slide 20",
  d: "Start with one cluster and repeatedly split one cluster in two with K-means until K clusters exist. Less sensitive to initialization; can give a partitional or hierarchical result." });
N({ id: "kmlim", n: "Limitations of K-means", a: "clu", k: "concept", p: "kmeans", l: "l7", s: "kmeans", sl: "Sessions 8–9, slide 21",
  d: "Problems with differing sizes (a big cluster is split), differing densities (a sparse cluster is chopped), non-globular shapes (crescents cut across); sensitive to outliers.",
  how: { steps: ["Recognize: how many points (size), how tightly packed (density), what outline (shape).", "Fix size/density/shape: use many clusters then merge, or a method for arbitrary shapes and noise (DBSCAN).", "Fix outliers: K-medoids [i: pairing from the K-medoid slides]."] },
  trap: ["\"Use a method robust to outliers\" does not fix size, density or shape (quiz Q4)."], ex: ["4.1", "3.1"] });
N({ id: "kmedoids", n: "K-medoids", a: "clu", k: "algorithm", p: "partitional", l: "l7", s: "kmedoids", sl: "Sessions 8–9, slides 22–27", sup: "unsupervised",
  d: "Like K-means, but each cluster is represented by its medoid, the most centrally located actual object, so outliers pull it far less.",
  how: { ex: "The medoid of {8, 9, 10, 25} is 9 or 10 (total distance 18), while the mean jumps to 13." },
  use: ["Data with outliers where a centre must be a real object."], avoid: ["Large data with plain PAM (does not scale); still assumes center-based clusters [i]."],
  conf: [["kmeans", "Mean (any point in space) vs medoid (a real object)."]], ex: ["4.1"] });
N({ id: "pam", n: "PAM, CLARA, CLARANS", a: "clu", k: "algorithm", p: "kmedoids", l: "l7", s: "kmedoids", sl: "Sessions 8–9, slides 24–27",
  d: "PAM (1987): choose k medoids, assign, try swapping a medoid with a random non-medoid, keep improving swaps; works on small data, does not scale. CLARA (1990): run PAM on several samples, keep the best; depends on sample quality. CLARANS (1994): randomized sampling during the search." });
N({ id: "hier", n: "Hierarchical clustering", a: "clu", k: "family", p: "clucat", l: "l7", s: "hier", sl: "Sessions 8–9, slides 28–37",
  d: "Produces nested clusters as a tree (dendrogram). Agglomerative (merge, more popular) or divisive (split).",
  why: "No need to fix the number of clusters (cut the dendrogram anywhere); clusters may match meaningful taxonomies (animal kingdom, phylogeny).",
  ex: ["3.2", "5.1"] });
N({ id: "agglo", n: "Agglomerative hierarchical clustering", a: "clu", k: "algorithm", p: "hier", l: "l7", s: "hier", sl: "Sessions 8–9, slides 32–37", sup: "unsupervised",
  d: "Start with every point as a cluster; repeatedly merge the two closest clusters and update the proximity matrix until one cluster remains.",
  io: { in: "A proximity (distance) matrix and a linkage rule.", lab: "No.", out: "A dendrogram (sequence of merges)." },
  how: { steps: ["Compute the proximity matrix.", "Let each point be a cluster.", "Merge the two closest clusters.", "Update the proximity matrix using the linkage rule (MIN, MAX, group average, centroid distance, Ward's).", "Repeat until one cluster."], ex: "Slide 34: C3 and C4 (distance 8) merge into C3′; its new distances depend on the linkage." },
  use: ["You want a hierarchy or taxonomy (species families), or K is unknown."],
  avoid: ["Very large data [i: the proximity matrix grows with n²]."],
  conf: [["kmeans", "Hierarchical gives a tree and needs no K up front; K-means gives one flat partition."]], ex: ["3.2", "5.1"] });
N({ id: "linkage", n: "Inter-cluster similarity (linkage)", a: "clu", k: "family", p: "agglo", l: "l7", s: "hier", sl: "Sessions 8–9, slides 35–37",
  d: "How the distance between two clusters is defined: MIN (single link), MAX (complete link), group average, distance between centroids, objective-driven (Ward's method).",
  why: "The same data gives different trees under different rules (slide 36).",
  how: { steps: ["Shapes elongated/irregular and little noise → MIN.", "Compact clusters and noise → MAX, group average or Ward's.", "Noise between clusters → avoid MIN (chaining)."] },
  ex: ["3.2"] });
N({ id: "minlink", n: "MIN (single link)", a: "clu", k: "measure", p: "linkage", l: "l7", s: "hier", sl: "Sessions 8–9, slides 35–37",
  d: "Cluster distance = distance of the closest pair of points. Strength: handles non-elliptical shapes. Limitation: sensitive to noise and outliers (chaining: a few close points join two clusters).",
  ex: ["3.2"] });
N({ id: "maxlink", n: "MAX (complete link)", a: "clu", k: "measure", p: "linkage", l: "l7", s: "hier", sl: "Sessions 8–9, slides 35–37",
  d: "Cluster distance = distance of the farthest pair. Strength: less susceptible to noise and outliers. Limitation: tends to break large clusters; biased toward globular clusters; one far point delays merging.",
  ex: ["3.2"] });
N({ id: "avglink", n: "Group average", a: "clu", k: "measure", p: "linkage", l: "l7", s: "hier", sl: "Sessions 8–9, slides 35–37",
  d: "Cluster distance = average of all pairwise distances. Reduces the effect of extremes; may overlook the distribution inside clusters.", ex: ["3.2"] });
N({ id: "ward", n: "Ward's method", a: "clu", k: "measure", p: "linkage", l: "l7", s: "hier", sl: "Sessions 8–9, slide 35",
  d: "Objective-driven linkage that uses squared error: merge the pair of clusters whose merge increases SSE the least.",
  how: { idea: "Behaves like K-means' objective, so it favours compact, globular clusters [i: the slides only name it as using squared error]." }, ex: ["3.2"] });
N({ id: "dbscan", n: "DBSCAN", a: "clu", k: "algorithm", p: "clucat", l: "l8", s: "dbscan", sl: "Sessions 8–9, slides 38–44", sup: "unsupervised",
  d: "Density-based clustering: a cluster is a dense region; points are labelled core, border or noise using Eps and MinPts; noise is removed and core points within Eps of each other form clusters.",
  why: "Finds clusters of arbitrary shape and handles noise in one scan, without K (slide 39).",
  io: { in: "Points, a distance, Eps (radius) and MinPts.", lab: "No.", out: "Clusters plus points labelled as noise." },
  how: { steps: ["Core: at least MinPts points within Eps. Border: fewer, but within Eps of a core point. Noise: neither.", "Eliminate noise points.", "Core points within Eps of each other share a cluster; border points join a neighbouring core point's cluster.", "Choose Eps at the knee of the sorted k-th nearest-neighbour distance plot (slide 44)."] },
  use: ["Irregular or intertwined shapes (crescents, rings, spirals) and noise.", "The number of clusters is unknown."],
  avoid: ["Clusters with varying densities (one Eps cannot fit both); high-dimensional data."],
  alt: [["snn", "Varying densities and high dimensions."], ["kmeans", "Round, similar-density blobs: simpler and fast."]],
  clue: ["\"arbitrary shapes\", \"noise\", \"crescents/rings/spirals\", \"no K\""],
  trap: ["DBSCAN needs Eps and MinPts, never K, and has no random initialization.", "Core = at least MinPts (quiz key)."],
  just: "Point to non-globular shapes or scattered noise in the plot and say density connectivity follows the shape while noise is discarded.",
  conf: [["minlink", "Both follow chains of nearby points; DBSCAN removes noise first, MIN chains through it."], ["kmeans", "Density vs centroid."]],
  ex: ["3.1", "4.1"] });
N({ id: "kdist", n: "Choosing Eps and MinPts (k-distance plot)", a: "clu", k: "technique", p: "dbscan", l: "l8", s: "dbscan", sl: "Sessions 8–9, slide 44",
  d: "Points in a cluster have their k-th nearest neighbour at about the same distance; noise points have it farther. Sort every point's k-th nearest-neighbour distance and pick Eps at the sharp rise (knee)." });
N({ id: "snn", n: "Shared nearest neighbor (SNN) clustering", a: "clu", k: "algorithm", p: "dbscan", l: "l8", s: "snn", sl: "Sessions 8–9, slides 45–51", sup: "unsupervised",
  d: "Similarity = number of shared neighbours. Sparsify the similarity matrix to the k most similar neighbours, build the SNN graph, compute SNN density, then run DBSCAN-style steps.",
  why: "Sparsifying fixes high dimensionality; SNN density is relative, so sparse and dense clusters both look dense to their own members (fixes varying density).",
  how: { steps: ["Similarity matrix (e.g. cosine).", "Keep only the k strongest links per point.", "SNN graph: edge weight = shared neighbours.", "SNN density: points with SNN similarity ≥ Eps (or sum of SNN similarities of the k nearest neighbours).", "Core points: density ≥ MinPts; then DBSCAN steps."] },
  use: ["DBSCAN fails because of varying densities or high dimensionality."] });
N({ id: "validity", n: "Cluster validity", a: "clu", k: "family", p: "clu", l: "l8", s: "validity", sl: "Sessions 8–9, slides 52–61",
  d: "Evaluating clusterings (\"the most difficult and frustrating part of cluster analysis\"): clustering tendency, external comparison, internal fit, comparing clusterings, the right number of clusters.",
  why: "Every algorithm finds clusters, even in random noise; without labels you need another way to grade results.",
  how: { steps: ["External index: match externally supplied labels (entropy).", "Internal index: goodness without external information (SSE, silhouette).", "Relative index: compare two clusterings."] },
  trap: ["Without labels there is no accuracy; challenges of unlabelled data are the topic of mock exam 5.2 [i]."], ex: ["5.2"] });
N({ id: "corrval", n: "Validity via correlation", a: "clu", k: "measure", p: "validity", l: "l8", s: "validity", sl: "Sessions 8–9, slides 56–57",
  d: "Correlate the incidence matrix (1 if two points share a cluster) with the proximity matrix. With distances, a good clustering gives a strongly negative correlation (−0.9235 vs −0.5810 for random data). Not good for density- or contiguity-based clusters." });
N({ id: "cohesep", n: "Cohesion and separation (SSE, BSS)", a: "clu", k: "measure", p: "validity", l: "l8", s: "validity", sl: "Sessions 8–9, slides 58–59",
  d: "Cohesion SSE = Σ Σ (x − mᵢ)² (lower = tighter). Separation BSS = Σ |Cᵢ|(m − mᵢ)² (higher = farther apart). SSE + BSS = total sum of squares, a constant.",
  how: { ex: "{1,2,3}, {8,9,10,25}: SSE 196, BSS 207.4, total 403.4." } });
N({ id: "silhouette", n: "Silhouette coefficient", a: "clu", k: "measure", p: "validity", l: "l8", s: "validity", sl: "Sessions 8–9, slide 60",
  d: "For a point: a = average distance to its own cluster, b = smallest average distance to another cluster; s = 1 − a/b (if a < b). Close to 1 = well placed; average over a cluster or the clustering.",
  how: { ex: "Point 2 in {1,2,3} vs {8,9,10}: a = 1, b = 7, s = 0.857." } });
N({ id: "outana", n: "Outlier analysis", a: "clu", k: "family", p: "clu", l: "l8", s: "outlier", sl: "Sessions 8–9, slides 62–71",
  d: "Find the top n objects dissimilar from the rest (fraud, telecom fraud, medical analysis). Approaches: statistics-based (Grubbs' test, likelihood) and distance-based (kNN, density-based, clustering-based).",
  use: ["The goal is the unusual objects themselves (fraud, voter fraud scenario in mock exam 5.1 B) [i]."], ex: ["5.1", "1.2"] });
N({ id: "grubbs", n: "Grubbs' test", a: "clu", k: "technique", p: "outana", l: "l8", s: "outlier", sl: "Sessions 8–9, slide 65",
  d: "G = max|X − X̄| / s, compared with a critical value. Univariate, assumes normality, detects one outlier at a time (remove it and repeat).",
  avoid: ["Statistical approaches: mostly single-attribute; the distribution is often unknown; hard in high dimensions (slide 67)."] });
N({ id: "distout", n: "Distance- and density-based outlier detection", a: "clu", k: "technique", p: "outana", l: "l8", s: "outlier", sl: "Sessions 8–9, slides 66–71",
  d: "Likelihood approach: mixture D = (1 − λ)M + λA, move points to A if log-likelihood rises. kNN: O(m²), parameter-sensitive, global thresholds fail with differing densities. Density-based: O(m²), hard to pick bounds. Clustering-based: depends on the number and quality of clusters." });

/* ======================= ASSOCIATION RULES ======================= */
N({ id: "assoc", n: "Association rule mining", a: "assoc", k: "area", l: "l9", s: "basics", sl: "Session 10, slides 1–9",
  d: "Given transactions, find rules that predict the occurrence of an item based on the occurrences of other items ({Diaper} → {Beer}).",
  why: "Market-basket analysis, cross-selling, finding co-occurring items or words (Lab 1 mined frequent patterns in documents).",
  io: { in: "Transaction data (each record a set of items), minsup and minconf.", lab: "Not specified as supervised or unsupervised on the slides [ns]; no class label is needed [i].", out: "Frequent itemsets and rules X → Y with support and confidence." },
  how: { steps: ["Frequent itemset generation: all itemsets with support ≥ minsup.", "Rule generation: high-confidence rules from each frequent itemset (binary partitions).", "Evaluate interestingness (lift, etc.)."] },
  use: ["\"Which items/companies/words appear together?\""], avoid: ["You need cause and effect: rules show co-occurrence, not causality."],
  clue: ["\"transactions\", \"baskets\", \"appear together\", \"min_support\", \"frequent itemsets\""],
  conf: [["clu", "Clustering groups records; association rules link items within records [i]."]], ex: ["6"] });
N({ id: "support", n: "Support and support count", a: "assoc", k: "measure", p: "assoc", l: "l9", s: "basics", sl: "Session 10, slides 3–5",
  d: "Support count σ(X): number of transactions containing X. Support s(X) = σ(X)/N. Frequent itemset: s ≥ minsup. s(X → Y) = σ(X ∪ Y)/N.",
  how: { ex: "s({Milk, Bread, Diaper}) = 2/5 = 0.4." }, trap: ["X ∪ Y means transactions containing all items of X and Y."], ex: ["6"] });
N({ id: "confidence", n: "Confidence", a: "assoc", k: "measure", p: "assoc", l: "l9", s: "basics", sl: "Session 10, slide 5",
  d: "c(X → Y) = σ(X ∪ Y) / σ(X): how often Y appears in transactions that contain X.",
  how: { ex: "{Milk, Diaper} → {Beer}: 2/3 = 0.67." }, trap: ["High confidence can be misleading if Y is common anyway (Tea → Coffee: lift 0.833)."] });
N({ id: "causality", n: "Causality vs co-occurrence", a: "assoc", k: "concept", p: "assoc", l: "l9", s: "causality", sl: "Session 10, slide 6",
  d: "Association rules describe co-occurrence, not cause and effect (ice cream and drowning both rise in hot weather)." });
N({ id: "lattice", n: "Itemset lattice and the cost of mining", a: "assoc", k: "concept", p: "assoc", l: "l9", s: "task", sl: "Session 10, slides 7–11",
  d: "d items give 2ᵈ candidate itemsets; brute-force counting is O(NMw). Rules from the same itemset share support, so support and confidence can be decoupled (two-step approach)." });
N({ id: "aprioriprin", n: "Apriori principle (anti-monotone support)", a: "assoc", k: "concept", p: "assoc", l: "l9", s: "apriori", sl: "Session 10, slide 13",
  d: "If an itemset is frequent, all its subsets are frequent; if it is infrequent, all its supersets are infrequent and can be pruned. X ⊆ Y ⇒ s(X) ≥ s(Y)." });
N({ id: "apriori", n: "Apriori algorithm", a: "assoc", k: "algorithm", p: "assoc", l: "l9", s: "apriori", sl: "Session 10, slides 12–23",
  d: "Level-wise: generate candidate (k+1)-itemsets from frequent k-itemsets, prune candidates with infrequent subsets, count support with a database scan, keep the frequent ones; repeat.",
  how: { steps: ["k = 1: find frequent 1-itemsets.", "Generate (k+1)-candidates from frequent k-itemsets.", "Prune candidates with an infrequent subset.", "Scan the DB to count support; eliminate infrequent ones.", "Repeat until no new frequent itemsets."] },
  avoid: ["Long patterns or huge data: many scans and candidates (bottleneck: candidate generation and counting)."],
  conf: [["fpgrowth", "FP-Growth avoids candidate generation entirely."]], ex: ["6"] });
N({ id: "aprimp", n: "Improving Apriori: hash tree, Partition, DHP, Sampling, DIC", a: "assoc", k: "technique", p: "apriori", l: "l9", s: "apriori", sl: "Session 10, slides 15–23 (self study)",
  d: "Hash tree speeds support counting; Partition scans the DB twice; DHP hashes to cut candidates; Sampling mines a sample then verifies; DIC starts counting itemsets earlier. Ideas: fewer scans, fewer candidates, faster counting." });
N({ id: "maxclosed", n: "Maximal and closed frequent itemsets", a: "assoc", k: "concept", p: "assoc", l: "l9", s: "compact", sl: "Session 10, slides 24–27",
  d: "Maximal: frequent with no frequent immediate superset. Closed: no immediate superset has the same support. Maximal ⊆ closed ⊆ frequent; closed itemsets keep all support information.",
  how: { ex: "Slide 24: 3069 frequent itemsets but only three real patterns." } });
N({ id: "fpgrowth", n: "FP-Growth", a: "assoc", k: "algorithm", p: "assoc", l: "l9", s: "fpgrowth", sl: "Session 10, slides 28–39",
  d: "Mine frequent itemsets without candidate generation: compress the database into an FP-tree (two scans), then mine conditional FP-trees bottom-up (divide and conquer).",
  io: { in: "Transactions and min_support.", out: "All frequent itemsets." },
  how: { steps: ["Scan 1: count items; keep frequent ones; sort by descending frequency.", "Scan 2: reorder each transaction's frequent items and insert it into the tree; shared prefixes increase counts.", "Header table links nodes of the same item.", "For each item bottom-up: collect prefix paths (conditional pattern base), build its conditional FP-tree, mine recursively."],
    ex: "Slides 32–34 (min_support 3): order f, c, a, b, m, p → root → f:4 → c:3 → a:3 → (m:2 → p:2), (b:1 → m:1); f:4 → b:1; root → c:1 → b:1 → p:1." },
  use: ["Many or long frequent patterns; Apriori is too slow."],
  trap: ["Sorting by frequency is what makes prefixes shared and the tree small (quiz)."],
  conf: [["apriori", "Candidate generation and repeated scans vs a compressed tree and two scans."]], ex: ["6"] });
N({ id: "interest", n: "Interestingness measures", a: "assoc", k: "family", p: "assoc", l: "l9", s: "evaluation", sl: "Session 10, slides 40–53",
  d: "Measures beyond support and confidence, computed from the contingency table: lift, interest, PS, φ, and others; properties of a good measure; cross support and h-confidence; Simpson's paradox; subjective interestingness.",
  why: "Mining produces too many rules, and high confidence can still be misleading." });
N({ id: "lift", n: "Lift / interest", a: "assoc", k: "measure", p: "interest", l: "l9", s: "evaluation", sl: "Session 10, slide 45",
  d: "Lift = P(Y | X) / P(Y); interest = P(X, Y) / (P(X)P(Y)). = 1 independent, > 1 positive, < 1 negative association.",
  how: { ex: "Tea → Coffee: confidence 0.75 but lift 0.833 (negative). Newspaper and coffee: lift 1.0 (independent)." } });
N({ id: "assoccorr", n: "Correlation for rules and other statistical measures", a: "assoc", k: "measure", p: "interest", l: "l9", s: "correlation", sl: "Session 10, slides 44–46, 73–74",
  d: "PS = P(X, Y) − P(X)P(Y); φ-coefficient; Corr(A, B) = P(A ∪ B)/(P(A)P(B)) with 1 = independent. Games and videos: Corr 0.89 < 1 despite confidence 0.67." });
N({ id: "crosssup", n: "Cross support and h-confidence", a: "assoc", k: "measure", p: "interest", l: "l9", s: "evaluation", sl: "Session 10, slides 49–51",
  d: "Setting minsup is hard: too high misses rare items ({caviar, vodka}), too low explodes the itemsets. Cross support r(X) = min s / max s; h-confidence = the minimum confidence of any rule from X." });
N({ id: "simpson", n: "Simpson's paradox", a: "assoc", k: "concept", p: "interest", l: "l9", s: "evaluation", sl: "Session 10, slide 52",
  d: "Hidden (confounding) variables can make an observed relationship vanish or reverse; proper grouping is needed." });
N({ id: "multilevel", n: "Multilevel, multidimensional and quantitative rules", a: "assoc", k: "technique", p: "assoc", l: "l9", s: "multilevel", sl: "Session 10, slides 54–72 (optional)",
  d: "Item hierarchies with uniform or reduced support (4 strategies), multidimensional rules (age, income ⇒ buys), discretization of quantitative attributes (Srikant & Agrawal, K-complete, R-interesting)." });
N({ id: "weighted", n: "Weighted items", a: "assoc", k: "technique", p: "assoc", l: "l9", s: "correlation", sl: "Session 10, slide 75",
  d: "Give items weights (e.g. profit), compute weighted support, keep rules above a minimum weighted support. {B, E}: (0.3 + 0.9) × 5/7 = 0.86." });

/* ---------- cross-links ---------- */
E("clu", "supunsup", "defined by", "Clustering is unsupervised: class labels are unknown (Sessions 3–4, slide 4).");
E("clu", "cls", "compared with", "Labels decide it: known labels → classification; discover groups → clustering (mock exam 5.1).");
E("kmeans", "euclid", "uses", "Closeness is measured by Euclidean distance (or cosine, correlation) (slide 17).");
E("kmeans", "sse", "measured by", "K-means is evaluated (and its runs compared) by SSE (slide 19).");
E("kmeans", "outlier", "sensitive to", "The mean is dragged by outliers (1B: mean is outlier-sensitive).");
E("kmedoids", "kmeans", "improves on", "Medoids reduce the influence of outliers.");
E("kmedoids", "outlier", "robust to", "A medoid must be a real central object, so outliers barely move it.");
E("bisecting", "initcent", "fixes", "Bisecting K-means is less sensitive to initialization (slide 20).");
E("dbscan", "kmlim", "fixes", "Arbitrary shapes and noise: the solution slide 21 names for K-means' limitations.");
E("dbscan", "density", "uses", "Center-based density: number of points within Eps (Sessions 1–2, slide 65).");
E("snn", "dbscan", "improves on", "SNN density fixes DBSCAN's varying-density and high-dimensional weaknesses.");
E("snn", "curse", "fixes", "Sparsifying drops the many meaningless distances in high dimensions.");
E("minlink", "dbscan", "compared with", "Both follow chains of close points; MIN chains through noise, DBSCAN removes it.");
E("ward", "sse", "uses", "Ward's method merges to increase squared error the least.");
E("agglo", "linkage", "requires", "Updating the proximity matrix needs a definition of inter-cluster similarity.");
E("maxlink", "minlink", "compared with", "Farthest pair (compact, robust) vs closest pair (shapes, chaining).");
E("silhouette", "cohesep", "combines", "Silhouette uses cohesion (a) and separation (b) for one point.");
E("validity", "sse", "uses", "SSE is the slide's internal index example.");
E("validity", "entropy", "uses", "Entropy is the slide's external index example (slide 55).");
E("initcent", "agglo", "fixed by", "Hierarchical clustering on a sample can provide initial centroids (slide 18).");
E("outana", "outlier", "finds", "Outlier analysis looks for objects dissimilar from the rest.");
E("distout", "knn", "uses", "Nearest-neighbour outlier detection ranks points by their distance to neighbours.");
E("assoc", "transdata", "requires", "Rules are mined from transaction data.");
E("apriori", "aprioriprin", "uses", "Candidates with an infrequent subset are pruned by the Apriori principle.");
E("apriori", "support", "uses", "Each level counts support and keeps itemsets above minsup.");
E("fpgrowth", "apriori", "improves on", "No candidate generation, only two DB scans (slide 39).");
E("confidence", "support", "computed from", "c(X → Y) = σ(X ∪ Y) / σ(X).");
E("lift", "confidence", "improves on", "Lift corrects confidence for how common Y already is (Tea → Coffee).");
E("assoc", "causality", "limited by", "Rules show co-occurrence, not causality.");
E("maxclosed", "fpgrowth", "used with", "Lab 1 Q7 ran MaxFPGrowth, which returns only maximal patterns.");
E("multilevel", "discretize", "uses", "Quantitative rules discretize numeric attributes into intervals (slides 65–66).");
E("assoccorr", "corr", "compared with", "Different measures that share a name: object correlation (1B) vs itemset correlation (Session 10).");
})();
